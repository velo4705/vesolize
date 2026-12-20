import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export interface DeadlockAction {
  id: number;
  label: string;
  detail: string;
}

export interface DeadlockMachineState {
  threads: string[];
  mutexes: string[];
  owners: Record<string, string>;
  waiting: Record<string, string>;
  deadlockCycle: string[] | null;
  lastAction: DeadlockAction | null;
  halted: boolean;
}

interface Command {
  thread: string;
  action: 'ACQUIRE' | 'RELEASE';
  mutex: string;
  span: TokenSpan;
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
    const match = line.match(/^([A-Za-z]\w*)\s+(ACQUIRE|RELEASE)\s+([A-Za-z]\w*)$/i);
    if (!match) return { commands, error: `Unknown lock command "${line}".`, span };
    commands.push({
      thread: match[1],
      action: match[2].toUpperCase() as 'ACQUIRE' | 'RELEASE',
      mutex: match[3],
      span,
    });
  }
  return { commands };
}

function findCycle(
  owners: Record<string, string>,
  waiting: Record<string, string>,
): string[] | null {
  const adjacency = new Map<string, string[]>();
  const add = (from: string, to: string) => {
    adjacency.set(from, [...(adjacency.get(from) ?? []), to]);
  };
  for (const [thread, mutex] of Object.entries(waiting)) add(thread, mutex);
  for (const [mutex, thread] of Object.entries(owners)) add(mutex, thread);

  const visited = new Set<string>();
  const path: string[] = [];

  const walk = (node: string): string[] | null => {
    if (path.includes(node)) {
      const index = path.indexOf(node);
      return [...path.slice(index), node];
    }
    if (visited.has(node)) return null;
    path.push(node);
    for (const next of adjacency.get(node) ?? []) {
      const found = walk(next);
      if (found) return found;
    }
    path.pop();
    visited.add(node);
    return null;
  };

  for (const thread of Object.keys(waiting)) {
    const found = walk(thread);
    if (found) return found;
  }
  return null;
}

function emptyState(): DeadlockMachineState {
  return {
    threads: [],
    mutexes: [],
    owners: {},
    waiting: {},
    deadlockCycle: null,
    lastAction: null,
    halted: false,
  };
}

export function compileDeadlockTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<DeadlockMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const parsed = parseCommands(code);

  if (parsed.error) {
    return [
      {
        stepIndex: 0,
        activeSpan: parsed.span ?? null,
        narration: `I can't run this lock script yet: ${parsed.error}`,
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  const threads = new Set<string>();
  const mutexes = new Set<string>();
  const owners: Record<string, string> = {};
  const waiting: Record<string, string> = {};
  let deadlockCycle: string[] | null = null;
  let lastAction: DeadlockAction | null = null;
  let halted = false;
  let executed = 0;

  const snapshot = (): DeadlockMachineState => ({
    threads: Array.from(threads).sort(),
    mutexes: Array.from(mutexes).sort(),
    owners: { ...owners },
    waiting: { ...waiting },
    deadlockCycle: deadlockCycle ? [...deadlockCycle] : null,
    lastAction,
    halted,
  });

  const steps: ExecutionStep<DeadlockMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'No locks are held yet. Each command acquires or releases one mutex for one thread.',
      output: '',
      machineState: snapshot(),
    },
  ];

  const pushStep = (span: TokenSpan | null, detail: string) => {
    lastAction = { id: executed, label: 'lock', detail };
    steps.push({
      stepIndex: steps.length,
      activeSpan: span,
      narration: detail,
      output: '',
      machineState: snapshot(),
    });
    executed += 1;
  };

  for (const command of parsed.commands) {
    if (executed >= limit) break;
    threads.add(command.thread);
    mutexes.add(command.mutex);
    let detail = '';

    if (command.action === 'ACQUIRE') {
      const owner = owners[command.mutex];
      if (owner === command.thread) {
        detail = `${command.thread} already owns ${command.mutex}.`;
      } else if (!owner) {
        owners[command.mutex] = command.thread;
        delete waiting[command.thread];
        detail = `${command.thread} acquires ${command.mutex}.`;
      } else {
        waiting[command.thread] = command.mutex;
        detail = `${command.thread} waits for ${command.mutex}, held by ${owner}.`;
      }
    } else {
      if (owners[command.mutex] !== command.thread) {
        detail = `${command.thread} does not own ${command.mutex}, so nothing is released.`;
      } else {
        delete owners[command.mutex];
        const waiter = Object.entries(waiting).find(([, mutex]) => mutex === command.mutex)?.[0];
        if (waiter) {
          owners[command.mutex] = waiter;
          delete waiting[waiter];
          detail = `${command.thread} releases ${command.mutex}. ${waiter} was waiting and now owns it.`;
        } else {
          detail = `${command.thread} releases ${command.mutex}.`;
        }
      }
    }

    deadlockCycle = findCycle(owners, waiting);
    if (deadlockCycle) {
      detail += ` DEADLOCK DETECTED: ${deadlockCycle.join(' → ')}.`;
    }
    pushStep(command.span, detail);
  }

  if (executed >= limit) {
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
    return steps;
  }

  halted = true;
  steps.push({
    stepIndex: steps.length,
    activeSpan: null,
    narration: deadlockCycle
      ? `Script complete with a deadlock: ${deadlockCycle.join(' → ')}.`
      : 'Script complete with no deadlock.',
    output: '',
    machineState: snapshot(),
    isHalted: true,
  });

  return steps;
}
