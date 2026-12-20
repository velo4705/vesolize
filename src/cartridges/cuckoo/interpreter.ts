import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export type CuckooOperation = 'INSERT' | 'LOOKUP' | 'DELETE';

export interface CuckooBounce {
  key: string;
  fromTable: 1 | 2;
  fromSlot: number;
  toTable: 1 | 2;
  toSlot: number;
  evicted: string;
}

export interface CuckooAction {
  id: number;
  label: string;
  detail: string;
}

export interface CuckooMachineState {
  t1: Array<string | null>;
  t2: Array<string | null>;
  h1: number | null;
  h2: number | null;
  key: string | null;
  operation: CuckooOperation | null;
  found: boolean | null;
  bounces: CuckooBounce[];
  cycle: boolean;
  lastAction: CuckooAction | null;
  halted: boolean;
}

interface CuckooCommand {
  kind: CuckooOperation;
  key: string;
  span: TokenSpan;
}

const SLOTS = 8;
const MAX_KICKS = 8;

function hash(key: string, seed: number): number {
  let value = seed >>> 0;
  for (let index = 0; index < key.length; index += 1) {
    value ^= key.charCodeAt(index);
    value = Math.imul(value, 16777619);
  }
  return (value >>> 0) % SLOTS;
}

export function h1(key: string): number {
  return hash(key, 2166136261);
}

export function h2(key: string): number {
  return hash(key, 0x9e3779b9);
}

function parseCommands(code: string): {
  commands: CuckooCommand[];
  error?: string;
  span?: TokenSpan;
} {
  const commands: CuckooCommand[] = [];
  let offset = 0;
  for (const raw of code.split('\n')) {
    const line = raw.split(';')[0].trim();
    const span = { from: offset, to: offset + raw.length };
    offset += raw.length + 1;
    if (!line) continue;
    const match = line.match(/^(INSERT|LOOKUP|DELETE)\s+"([^"]+)"$/i);
    if (!match) return { commands, error: `Unknown cuckoo command "${line}".`, span };
    commands.push({
      kind: match[1].toUpperCase() as CuckooOperation,
      key: match[2],
      span,
    });
  }
  return { commands };
}

function emptyState(): CuckooMachineState {
  return {
    t1: Array<string | null>(SLOTS).fill(null),
    t2: Array<string | null>(SLOTS).fill(null),
    h1: null,
    h2: null,
    key: null,
    operation: null,
    found: null,
    bounces: [],
    cycle: false,
    lastAction: null,
    halted: false,
  };
}

export function compileCuckooTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<CuckooMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const parsed = parseCommands(code);
  if (parsed.error) {
    return [
      {
        stepIndex: 0,
        activeSpan: parsed.span ?? null,
        narration: `I can't run this table yet: ${parsed.error}`,
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  const t1: Array<string | null> = Array<string | null>(SLOTS).fill(null);
  const t2: Array<string | null> = Array<string | null>(SLOTS).fill(null);
  let h1Value: number | null = null;
  let h2Value: number | null = null;
  let key: string | null = null;
  let operation: CuckooOperation | null = null;
  let found: boolean | null = null;
  let bounces: CuckooBounce[] = [];
  let cycle = false;
  let lastAction: CuckooAction | null = null;
  let halted = false;
  let executed = 0;

  const snapshot = (): CuckooMachineState => ({
    t1: [...t1],
    t2: [...t2],
    h1: h1Value,
    h2: h2Value,
    key,
    operation,
    found,
    bounces: bounces.map((bounce) => ({ ...bounce })),
    cycle,
    lastAction,
    halted,
  });

  const steps: ExecutionStep<CuckooMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'Both 8-slot tables are empty. Each key has one home in T1 and one in T2, so lookup only checks two slots.',
      output: '',
      machineState: snapshot(),
    },
  ];

  const pushStep = (
    span: TokenSpan | null,
    detail: string,
    extras: { isHalted?: boolean; error?: string } = {},
  ) => {
    lastAction = { id: executed, label: operation ?? 'table', detail };
    steps.push({
      stepIndex: steps.length,
      activeSpan: span,
      narration: detail,
      output: '',
      machineState: snapshot(),
      ...extras,
    });
    executed += 1;
  };

  for (const command of parsed.commands) {
    if (executed >= limit) break;
    operation = command.kind;
    key = command.key;
    h1Value = h1(command.key);
    h2Value = h2(command.key);
    found = null;
    bounces = [];
    cycle = false;

    if (command.kind === 'LOOKUP') {
      found = t1[h1Value] === command.key || t2[h2Value] === command.key;
      pushStep(
        command.span,
        `LOOKUP ${command.key}: T1[${h1Value}]=${t1[h1Value] ?? '·'}, T2[${h2Value}]=${t2[h2Value] ?? '·'} → ${found ? 'found' : 'missing'}.`,
      );
      continue;
    }

    if (command.kind === 'DELETE') {
      if (t1[h1Value] === command.key) {
        t1[h1Value] = null;
        found = true;
      } else if (t2[h2Value] === command.key) {
        t2[h2Value] = null;
        found = true;
      } else {
        found = false;
      }
      pushStep(
        command.span,
        `DELETE ${command.key}: ${found ? 'removed' : 'was not present'}.`,
      );
      continue;
    }

    if (t1[h1Value] === command.key || t2[h2Value] === command.key) {
      pushStep(command.span, `INSERT ${command.key}: already present.`);
      continue;
    }

    const savedT1 = [...t1];
    const savedT2 = [...t2];
    let current = command.key;
    let table: 1 | 2 = 1;
    const seen = new Set<string>();
    let placed = false;
    let kicks = 0;

    while (kicks <= MAX_KICKS) {
      const marker = `${table}:${current}`;
      if (seen.has(marker)) {
        cycle = true;
        break;
      }
      seen.add(marker);

      const slot = table === 1 ? h1(current) : h2(current);
      const existing = table === 1 ? t1[slot] : t2[slot];

      if (!existing) {
        if (table === 1) t1[slot] = current;
        else t2[slot] = current;
        placed = true;
        pushStep(
          command.span,
          `Place ${current} in T${table}[${slot}]. ${kicks} kick${kicks === 1 ? '' : 's'}.`,
        );
        break;
      }

      if (table === 1) t1[slot] = current;
      else t2[slot] = current;
      const other: 1 | 2 = table === 1 ? 2 : 1;
      const targetSlot = other === 1 ? h1(existing) : h2(existing);
      bounces.push({
        key: existing,
        fromTable: table,
        fromSlot: slot,
        toTable: other,
        toSlot: targetSlot,
        evicted: existing,
      });
      pushStep(
        command.span,
        `Kick ${existing} out of T${table}[${slot}] and send it to T${other}[${targetSlot}].`,
      );
      current = existing;
      table = other;
      kicks += 1;
    }

    if (!placed || cycle) {
      t1.splice(0, SLOTS, ...savedT1);
      t2.splice(0, SLOTS, ...savedT2);
      cycle = true;
      const message = `Rehash cycle detected after ${kicks} kicks. The table was restored.`;
      pushStep(command.span, message, { isHalted: true, error: message });
      return steps;
    }
  }

  if (executed >= limit) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true, error: message });
    return steps;
  }

  halted = true;
  pushStep(null, 'The cuckoo hash script is complete.', { isHalted: true });
  return steps;
}
