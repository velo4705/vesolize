import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export interface UnderloadTokenView {
  index: number;
  label: string;
  active: boolean;
}

export interface UnderloadAction {
  id: number;
  label: string;
  detail: string;
}

export interface UnderloadMachineState {
  stack: string[];
  streamWindow: UnderloadTokenView[];
  streamLength: number;
  ip: number;
  lastAction: UnderloadAction | null;
  halted: boolean;
}

type UnderloadOp =
  | { kind: 'push'; value: string; span: TokenSpan }
  | { kind: 'op'; char: string; span: TokenSpan };

class UnderloadStepLimit extends Error {}

function parseSource(source: string, fixedSpan?: TokenSpan): UnderloadOp[] {
  const ops: UnderloadOp[] = [];
  let index = 0;

  while (index < source.length) {
    const char = source[index];
    if (char === '(') {
      const start = index;
      index += 1;
      let depth = 1;
      while (index < source.length && depth > 0) {
        if (source[index] === '(') depth += 1;
        if (source[index] === ')') depth -= 1;
        index += 1;
      }
      ops.push({
        kind: 'push',
        value: source.slice(start + 1, depth === 0 ? index - 1 : index),
        span: fixedSpan ?? { from: start, to: index },
      });
    } else if (char === ')') {
      index += 1;
    } else {
      ops.push({
        kind: 'op',
        char,
        span: fixedSpan ?? { from: index, to: index + 1 },
      });
      index += 1;
    }
  }

  return ops;
}

function labelOf(op: UnderloadOp): string {
  if (op.kind === 'op') return op.char;
  return `(${op.value.length > 12 ? `${op.value.slice(0, 12)}…` : op.value})`;
}

function windowOf(
  stream: UnderloadOp[],
  center: number | null,
  activeIndex: number | null,
): UnderloadTokenView[] {
  const size = 40;
  const start = Math.max(
    0,
    Math.min(Math.max(0, stream.length - size), (center ?? 0) - Math.floor(size / 2)),
  );
  return stream.slice(start, start + size).map((op, offset) => ({
    index: start + offset,
    label: labelOf(op),
    active: start + offset === activeIndex,
  }));
}


export function compileUnderloadTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<UnderloadMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const stream = parseSource(code);
  const stack: string[] = [];
  let ip = 0;
  let activeIndex: number | null = null;
  let lastAction: UnderloadAction | null = null;
  let halted = false;
  let output = '';
  let executed = 0;

  const snapshot = (): UnderloadMachineState => ({
    stack: [...stack],
    streamWindow: windowOf(stream, ip, activeIndex),
    streamLength: stream.length,
    ip,
    lastAction,
    halted,
  });

  const steps: ExecutionStep<UnderloadMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'Underload starts with an empty stack of strings. Parentheses push code as data, and ^ runs a string as code.',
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
    if (executed >= limit) throw new UnderloadStepLimit();
  };

  const pop = (): string => stack.pop() ?? '';

  const run = () => {
    while (ip < stream.length) {
      const op = stream[ip];
      activeIndex = ip;
      ip += 1;
      let narration = '';

      if (op.kind === 'push') {
        stack.push(op.value);
        narration = `Push ${JSON.stringify(op.value)} as a string.`;
      } else if (op.char === ':') {
        const value = stack[stack.length - 1] ?? '';
        stack.push(value);
        narration = `Duplicate ${JSON.stringify(value)}.`;
      } else if (op.char === '!') {
        const value = pop();
        narration = `Drop ${JSON.stringify(value)}.`;
      } else if (op.char === '~') {
        const a = pop();
        const b = pop();
        stack.push(a, b);
        narration = 'Swap the top two strings.';
      } else if (op.char === '*') {
        const b = pop();
        const a = pop();
        stack.push(a + b);
        narration = `Concatenate into ${JSON.stringify(a + b)}.`;
      } else if (op.char === 'a') {
        const value = pop();
        const wrapped = `(${value})`;
        stack.push(wrapped);
        narration = `Wrap the top string: ${wrapped}.`;
      } else if (op.char === '^') {
        const value = pop();
        const spliced = parseSource(value, op.span);
        stream.splice(ip, 0, ...spliced);
        narration = `Splice ${spliced.length} instruction${spliced.length === 1 ? '' : 's'} from ${JSON.stringify(value)} into the stream.`;
      } else if (op.char === 'S') {
        const value = stack[stack.length - 1] ?? '';
        output += value;
        narration = `Print the top string ${JSON.stringify(value)}.`;
      } else {
        narration = `${JSON.stringify(op.char)} is a no-op in this subset.`;
      }

      lastAction = { id: executed, label: op.kind === 'op' ? op.char : 'push', detail: narration };
      pushStep(op.span, narration);
    }
  };

  try {
    run();
    halted = true;
    activeIndex = null;
    lastAction = { id: executed, label: 'done', detail: 'The instruction stream is empty.' };
    steps.push({
      stepIndex: steps.length,
      activeSpan: null,
      narration: lastAction.detail,
      output,
      machineState: snapshot(),
      isHalted: true,
    });
  } catch (error) {
    if (error instanceof UnderloadStepLimit) {
      const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
      steps.push({
        stepIndex: steps.length,
        activeSpan: null,
        narration: message,
        output,
        machineState: snapshot(),
        isHalted: true,
        error: message,
      });
    } else {
      const message = error instanceof Error ? error.message : 'Underload stopped.';
      steps.push({
        stepIndex: steps.length,
        activeSpan: null,
        narration: message,
        output,
        machineState: snapshot(),
        isHalted: true,
        error: message,
      });
    }
  }

  return steps;
}
