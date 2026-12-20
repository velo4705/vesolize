import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

const LEVELS = 4;

export interface SkipNodeView {
  id: string;
  key: number;
  height: number;
  next: Array<string | null>;
}

export type SkipPhase = 'idle' | 'search' | 'insert' | 'link' | 'done';

export interface SkipAction {
  id: number;
  label: string;
  detail: string;
}

export interface SkipListMachineState {
  nodes: SkipNodeView[];
  headNext: Array<string | null>;
  currentId: string;
  currentLevel: number;
  target: number | null;
  found: boolean | null;
  phase: SkipPhase;
  path: string[];
  lastAction: SkipAction | null;
  halted: boolean;
}

interface SkipNode {
  id: string;
  key: number;
  height: number;
  next: Array<string | null>;
}

interface Command {
  kind: 'INSERT' | 'SEARCH';
  key: number;
  span: TokenSpan;
}

function towerHeight(key: number): number {
  let x = key >>> 0;
  x ^= x >>> 16;
  x = Math.imul(x, 0x7feb352d);
  x ^= x >>> 15;
  x = Math.imul(x, 0x846ca68b);
  x ^= x >>> 16;
  return 1 + ((x >>> 0) % LEVELS);
}

function parseCommands(code: string): {
  commands: Command[];
  error?: string;
  span?: TokenSpan;
} {
  const commands: Command[] = [];
  let offset = 0;
  for (const raw of code.split('\n')) {
    const line = raw.split(';')[0].trim();
    const span = { from: offset, to: offset + raw.length };
    offset += raw.length + 1;
    if (!line) continue;
    const match = line.match(/^(INSERT|SEARCH)\s+(-?\d+)$/i);
    if (!match) return { commands, error: `Unknown skip-list command "${line}".`, span };
    commands.push({
      kind: match[1].toUpperCase() as 'INSERT' | 'SEARCH',
      key: Number(match[2]),
      span,
    });
  }
  return { commands };
}

function emptyState(): SkipListMachineState {
  return {
    nodes: [],
    headNext: Array<string | null>(LEVELS).fill(null),
    currentId: 'head',
    currentLevel: LEVELS - 1,
    target: null,
    found: null,
    phase: 'idle',
    path: [],
    lastAction: null,
    halted: false,
  };
}

export function compileSkipListTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<SkipListMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const parsed = parseCommands(code);

  if (parsed.error) {
    return [
      {
        stepIndex: 0,
        activeSpan: parsed.span ?? null,
        narration: `I can't run this index yet: ${parsed.error}`,
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  const nodes = new Map<string, SkipNode>();
  const headNext: Array<string | null> = Array<string | null>(LEVELS).fill(null);
  let currentId = 'head';
  let currentLevel = LEVELS - 1;
  let target: number | null = null;
  let found: boolean | null = null;
  let phase: SkipPhase = 'idle';
  let path: string[] = [];
  let lastAction: SkipAction | null = null;
  let halted = false;
  let executed = 0;
  let nodeCounter = 0;
  let commandSpan: TokenSpan | null = null;

  const snapshot = (): SkipListMachineState => ({
    nodes: Array.from(nodes.values()).map((node) => ({
      id: node.id,
      key: node.key,
      height: node.height,
      next: [...node.next],
    })),
    headNext: [...headNext],
    currentId,
    currentLevel,
    target,
    found,
    phase,
    path: [...path],
    lastAction,
    halted,
  });

  const steps: ExecutionStep<SkipListMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'The skip list starts with four empty levels. Level 3 is the express lane and Level 0 is the full sorted list.',
      output: '',
      machineState: snapshot(),
    },
  ];

  const record = (detail: string, nextPhase: SkipPhase) => {
    phase = nextPhase;
    lastAction = { id: executed, label: nextPhase, detail };
    steps.push({
      stepIndex: steps.length,
      activeSpan: commandSpan,
      narration: detail,
      output: '',
      machineState: snapshot(),
    });
    executed += 1;
    if (executed >= limit) throw new Error('STEP_LIMIT');
  };

  const nextAt = (id: string, level: number): string | null =>
    id === 'head' ? headNext[level] : nodes.get(id)?.next[level] ?? null;

  const keyAt = (id: string | null): number | null =>
    id === null ? null : id === 'head' ? -Infinity : nodes.get(id)?.key ?? null;

  const searchFor = (key: number): Array<string> => {
    const predecessors = Array<string>(LEVELS).fill('head');
    currentId = 'head';
    path = ['head'];

    for (let level = LEVELS - 1; level >= 0; level -= 1) {
      currentLevel = level;
      while (true) {
        const nextId = nextAt(currentId, level);
        const nextKey = keyAt(nextId);
        if (nextKey !== null && nextKey < key) {
          currentId = nextId as string;
          path.push(currentId);
          record(
            `L${level}: ${nextKey} < ${key}, race right to ${currentId}.`,
            'search',
          );
        } else {
          break;
        }
      }
      predecessors[level] = currentId;
      if (level > 0) {
        record(`Drop from L${level} to L${level - 1}.`, 'search');
      }
    }

    const candidate = nextAt(currentId, 0);
    found = candidate !== null && keyAt(candidate) === key;
    if (found && candidate) {
      currentId = candidate;
      path.push(candidate);
      record(`Target ${key} found.`, 'search');
    } else {
      record(`Target ${key} is not present at Level 0.`, 'search');
    }

    return predecessors;
  };

  try {
    for (const command of parsed.commands) {
      commandSpan = command.span;
      target = command.key;
      found = null;
      path = [];
      const predecessors = searchFor(command.key);

      if (command.kind === 'INSERT') {
        if (found) {
          record(`${command.key} already exists, so skip the insert.`, 'insert');
          continue;
        }

        const height = towerHeight(command.key);
        nodeCounter += 1;
        const node: SkipNode = {
          id: `n${nodeCounter}`,
          key: command.key,
          height,
          next: Array<string | null>(LEVELS).fill(null),
        };
        nodes.set(node.id, node);
        currentId = node.id;
        record(`Create tower ${node.id} for ${command.key} with height ${height}.`, 'insert');

        for (let level = 0; level < height; level += 1) {
          const predecessor = predecessors[level];
          const nextId = nextAt(predecessor, level);
          node.next[level] = nextId;
          if (predecessor === 'head') headNext[level] = node.id;
          else {
            const predNode = nodes.get(predecessor);
            if (predNode) predNode.next[level] = node.id;
          }
          currentLevel = level;
          currentId = node.id;
          record(
            `Link ${node.id} after ${predecessor} at L${level}.`,
            'link',
          );
        }
      }
    }

    halted = true;
    phase = 'done';
    currentId = 'head';
    path = [];
    lastAction = {
      id: executed,
      label: 'done',
      detail: 'The skip-list script is complete.',
    };
    steps.push({
      stepIndex: steps.length,
      activeSpan: null,
      narration: lastAction.detail,
      output: '',
      machineState: snapshot(),
      isHalted: true,
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'STEP_LIMIT') {
      const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
      steps.push({
        stepIndex: steps.length,
        activeSpan: null,
        narration: message,
        output: '',
        machineState: snapshot(),
        isHalted: true,
        error: message,
      });
    } else {
      const message = error instanceof Error ? error.message : 'The skip list stopped.';
      steps.push({
        stepIndex: steps.length,
        activeSpan: null,
        narration: message,
        output: '',
        machineState: snapshot(),
        isHalted: true,
        error: message,
      });
    }
  }

  return steps;
}
