import type { ExecutionStep } from '../../types/cartridge';

const COMMANDS = new Set(['i', 'd', 's', 'o']);

export interface DeadfishAction {
  id: number;
  char: string;
  label: string;
  detail: string;
}

export interface DeadfishMachineState {
  accumulator: number;
  history: number[];
  lastAction: DeadfishAction | null;
}

function initialState(): DeadfishMachineState {
  return {
    accumulator: 0,
    history: [0],
    lastAction: null,
  };
}

function normalize(value: number): { value: number; resetFrom: number | null } {
  if (value === -1 || value === 256) return { value: 0, resetFrom: value };
  return { value, resetFrom: null };
}

export function compileDeadfishTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<DeadfishMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const steps: ExecutionStep<DeadfishMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'The accumulator starts at 0. Use i to increment, d to decrement, s to square, and o to print.',
      output: '',
      machineState: initialState(),
    },
  ];

  let accumulator = 0;
  let history = [0];
  let output = '';
  let lastAction: DeadfishAction | null = null;
  let executed = 0;

  const snapshot = (): DeadfishMachineState => ({
    accumulator,
    history: [...history],
    lastAction,
  });

  const pushStep = (
    span: { from: number; to: number } | null,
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
  };

  let cursor = 0;
  while (cursor < code.length && executed < limit) {
    const index = cursor;
    cursor += 1;
    const char = code[index].toLowerCase();
    if (!COMMANDS.has(char)) continue;

    const before = accumulator;
    let next = accumulator;
    let narration = '';

    if (char === 'i') {
      next = before + 1;
      narration = `Increment ${before} to ${next}.`;
    } else if (char === 'd') {
      next = before - 1;
      narration = `Decrement ${before} to ${next}.`;
    } else if (char === 's') {
      next = before * before;
      narration = `Square ${before} to get ${next}.`;
    } else {
      output += `${before}\n`;
      narration = `Print ${before}.`;
    }

    const normalized = normalize(next);
    accumulator = normalized.value;
    if (normalized.resetFrom !== null) {
      narration += ` The value hit ${normalized.resetFrom}, so the accumulator resets to 0.`;
    }

    history = [...history, accumulator].slice(-14);
    lastAction = {
      id: executed,
      char,
      label: char,
      detail: narration,
    };

    pushStep({ from: index, to: index + 1 }, narration);
    executed += 1;
  }

  const remainingHasCommand = code
    .slice(cursor)
    .split('')
    .some((char) => COMMANDS.has(char.toLowerCase()));

  if (executed >= limit && remainingHasCommand) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true, error: message });
    return steps;
  }

  pushStep(
    null,
    `Done. The accumulator ended at ${accumulator} after ${executed} command${executed === 1 ? '' : 's'}.`,
    { isHalted: true },
  );

  return steps;
}
