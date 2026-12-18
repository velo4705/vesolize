import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

const BIT_COUNT = 16;
const HASH_COEFFICIENTS = [
  [18, 21, 28],
  [20, 20, 3],
  [9, 7, 30],
] as const;
const HASH_NAMES = ['H1', 'H2', 'H3'] as const;

export type BloomStatus = 'set' | 'already' | 'hit' | 'miss' | 'collision';

export interface BloomHashView {
  name: (typeof HASH_NAMES)[number];
  index: number;
  bit: number;
  status: BloomStatus;
}

export interface BloomAction {
  id: number;
  label: string;
  detail: string;
}

export interface BloomMachineState {
  bits: number[];
  key: string | null;
  command: 'ADD' | 'CHECK' | null;
  hashes: BloomHashView[];
  result: boolean | null;
  falsePositive: boolean;
  addedKeys: string[];
  fillRatio: number;
  lastAction: BloomAction | null;
  halted: boolean;
}

interface BloomCommand {
  kind: 'ADD' | 'CHECK';
  key: string;
  span: TokenSpan;
}

export function hashKey(key: string, hashIndex: number): number {
  const coefficients = HASH_COEFFICIENTS[hashIndex];
  let total = 0;
  for (let index = 0; index < key.length; index += 1) {
    total += key.charCodeAt(index) * coefficients[index % coefficients.length];
  }
  return total % BIT_COUNT;
}

function parseCommands(code: string): {
  commands: BloomCommand[];
  error?: string;
  span?: TokenSpan;
} {
  const commands: BloomCommand[] = [];
  let offset = 0;

  for (const raw of code.split('\n')) {
    const line = raw.split(';')[0].trim();
    const span = { from: offset, to: offset + raw.length };
    offset += raw.length + 1;
    if (!line) continue;

    const match = line.match(/^(ADD|CHECK)\s+(?:"([^"]*)"|(\S+))$/i);
    if (!match) {
      return { commands, error: `Unknown Bloom command "${line}".`, span };
    }
    commands.push({
      kind: match[1].toUpperCase() as 'ADD' | 'CHECK',
      key: match[2] ?? match[3],
      span,
    });
  }

  return { commands };
}

function emptyState(): BloomMachineState {
  return {
    bits: Array<number>(BIT_COUNT).fill(0),
    key: null,
    command: null,
    hashes: [],
    result: null,
    falsePositive: false,
    addedKeys: [],
    fillRatio: 0,
    lastAction: null,
    halted: false,
  };
}

export function compileBloomTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<BloomMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const parsed = parseCommands(code);

  if (parsed.error) {
    return [
      {
        stepIndex: 0,
        activeSpan: parsed.span ?? null,
        narration: `I can't run this filter yet: ${parsed.error}`,
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  const bits = Array<number>(BIT_COUNT).fill(0);
  const addedKeys: string[] = [];
  let key: string | null = null;
  let command: 'ADD' | 'CHECK' | null = null;
  let hashes: BloomHashView[] = [];
  let result: boolean | null = null;
  let falsePositive = false;
  let lastAction: BloomAction | null = null;
  let halted = false;
  let output = '';
  let executed = 0;

  const fillRatio = () => bits.filter((bit) => bit === 1).length / BIT_COUNT;

  const snapshot = (): BloomMachineState => ({
    bits: [...bits],
    key,
    command,
    hashes: hashes.map((hash) => ({ ...hash })),
    result,
    falsePositive,
    addedKeys: [...addedKeys],
    fillRatio: fillRatio(),
    lastAction,
    halted,
  });

  const steps: ExecutionStep<BloomMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'The 16-bit array starts at zero. ADD sets three hash bits, and CHECK asks whether all three are already set.',
      output,
      machineState: snapshot(),
    },
  ];

  const pushStep = (
    span: TokenSpan | null,
    narration: string,
    extras: { isHalted?: boolean; error?: string } = {},
  ) => {
    steps.push({
      stepIndex: steps.length,
      activeSpan: span,
      narration,
      output,
      machineState: snapshot(),
      ...extras,
    });
    executed += 1;
  };

  for (const item of parsed.commands) {
    if (executed >= limit) break;
    key = item.key;
    command = item.kind;
    const indices = HASH_NAMES.map((_, hashIndex) => hashKey(item.key, hashIndex));

    if (item.kind === 'ADD') {
      result = null;
      falsePositive = false;
      hashes = indices.map((index, hashIndex) => ({
        name: HASH_NAMES[hashIndex],
        index,
        bit: bits[index],
        status: bits[index] === 1 ? 'already' : 'set',
      }));
      for (const index of indices) bits[index] = 1;
      addedKeys.push(item.key);
      output += `add ${JSON.stringify(item.key)}\n`;
      lastAction = {
        id: executed,
        label: `ADD ${item.key}`,
        detail: `Set bits ${indices.join(', ')} for ${JSON.stringify(item.key)}.`,
      };
      pushStep(item.span, lastAction.detail);
    } else {
      const allSet = indices.every((index) => bits[index] === 1);
      result = allSet;
      falsePositive = allSet && !addedKeys.includes(item.key);
      hashes = indices.map((index, hashIndex) => ({
        name: HASH_NAMES[hashIndex],
        index,
        bit: bits[index],
        status:
          bits[index] === 1
            ? falsePositive
              ? 'collision'
              : 'hit'
            : 'miss',
      }));

      const verdict = allSet
        ? falsePositive
          ? 'false positive'
          : 'true positive'
        : 'definite negative';
      output += `${JSON.stringify(item.key)}: ${verdict}\n`;
      lastAction = {
        id: executed,
        label: `CHECK ${item.key}`,
        detail: allSet
          ? `All bits are set, so ${JSON.stringify(item.key)} is probably present${falsePositive ? ' (false positive)' : ''}.`
          : `At least one bit is zero, so ${JSON.stringify(item.key)} is definitely absent.`,
      };
      pushStep(item.span, lastAction.detail);
    }
  }

  if (executed >= limit && parsed.commands.length > 0) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true, error: message });
    return steps;
  }

  halted = true;
  lastAction = {
    id: executed,
    label: 'done',
    detail: `${Math.round(fillRatio() * 100)}% of the bit array is set.`,
  };
  pushStep(null, lastAction.detail, { isHalted: true });
  return steps;
}
