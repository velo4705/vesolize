import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export type FalseOp =
  | { kind: 'number'; value: number; span: TokenSpan }
  | { kind: 'block'; ops: FalseOp[]; span: TokenSpan }
  | { kind: 'op'; char: string; span: TokenSpan }
  | { kind: 'store' | 'fetch'; name: string; span: TokenSpan };

export type FalseValue =
  | { kind: 'number'; value: number }
  | { kind: 'block'; ops: FalseOp[] };

export type FalseStackView =
  | { kind: 'number'; value: number }
  | { kind: 'block'; size: number };

export type FalseVariableView =
  | { name: string; kind: 'empty' }
  | { name: string; kind: 'number'; value: number }
  | { name: string; kind: 'block'; size: number };

export interface FalseAction {
  id: number;
  label: string;
  detail: string;
}

export interface FalseMachineState {
  stack: FalseStackView[];
  variables: FalseVariableView[];
  depth: number;
  lastAction: FalseAction | null;
  halted: boolean;
}

const VARIABLE_NAMES = 'abcdefghijklmnopqrstuvwxyz'.split('');

class FalseParseError extends Error {
  span: TokenSpan;

  constructor(message: string, span: TokenSpan) {
    super(message);
    this.span = span;
  }
}

class StepLimitReached extends Error {}

function parseOps(
  source: string,
  start = 0,
  inBlock = false,
): { ops: FalseOp[]; index: number } {
  const ops: FalseOp[] = [];
  let index = start;

  while (index < source.length) {
    const char = source[index];

    if (/\s/.test(char)) {
      index += 1;
      continue;
    }

    if (char === '{') {
      while (index < source.length && source[index] !== '}') index += 1;
      if (index < source.length) index += 1;
      continue;
    }

    if (char === '[') {
      const from = index;
      const inner = parseOps(source, index + 1, true);
      index = inner.index;
      if (source[index] !== ']') {
        throw new FalseParseError('This block is missing its closing ].', { from, to: index });
      }
      index += 1;
      ops.push({ kind: 'block', ops: inner.ops, span: { from, to: index } });
      continue;
    }

    if (char === ']') {
      if (inBlock) return { ops, index };
      throw new FalseParseError('There is a ] without a matching [.', {
        from: index,
        to: index + 1,
      });
    }

    if (/\d/.test(char)) {
      const from = index;
      while (index < source.length && /\d/.test(source[index])) index += 1;
      ops.push({
        kind: 'number',
        value: Number(source.slice(from, index)),
        span: { from, to: index },
      });
      continue;
    }

    if (/[a-z]/.test(char)) {
      const from = index;
      const name = char;
      index += 1;
      if (source[index] === ':' || source[index] === ';') {
        const kind = source[index] === ':' ? 'store' : 'fetch';
        index += 1;
        ops.push({ kind, name, span: { from, to: index } });
      } else {
        ops.push({ kind: 'fetch', name, span: { from, to: index } });
      }
      continue;
    }

    ops.push({ kind: 'op', char, span: { from: index, to: index + 1 } });
    index += 1;
  }

  if (inBlock) throw new FalseParseError('This block is missing its closing ].', { from: start, to: index });
  return { ops, index };
}

function emptyState(): FalseMachineState {
  return {
    stack: [],
    variables: VARIABLE_NAMES.map((name) => ({ name, kind: 'empty' })),
    depth: 0,
    lastAction: null,
    halted: false,
  };
}

export function compileFalseTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<FalseMachineState>[] {
  const limit = Math.max(1, maxSteps);
  let parsed: { ops: FalseOp[]; index: number };

  try {
    parsed = parseOps(code);
  } catch (error) {
    const parseError =
      error instanceof FalseParseError
        ? error
        : new FalseParseError('Could not parse the program.', { from: 0, to: code.length });
    return [
      {
        stepIndex: 0,
        activeSpan: parseError.span,
        narration: `I can't run this yet: ${parseError.message}`,
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: parseError.message,
      },
    ];
  }

  const stack: FalseValue[] = [];
  const variables = new Map<string, FalseValue>();
  let depth = 0;
  let output = '';
  let lastAction: FalseAction | null = null;
  let halted = false;
  let executed = 0;

  const snapshot = (): FalseMachineState => ({
    stack: stack.map((value) =>
      value.kind === 'number'
        ? { kind: 'number', value: value.value }
        : { kind: 'block', size: value.ops.length },
    ),
    variables: VARIABLE_NAMES.map((name) => {
      const value = variables.get(name);
      if (!value) return { name, kind: 'empty' };
      return value.kind === 'number'
        ? { name, kind: 'number', value: value.value }
        : { name, kind: 'block', size: value.ops.length };
    }),
    depth,
    lastAction,
    halted,
  });

  const steps: ExecutionStep<FalseMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'FALSE is a stack machine. Numbers and [lambda blocks] go on the stack, and single characters are operators.',
      output,
      machineState: snapshot(),
    },
  ];

  const record = (op: FalseOp, detail: string) => {
    lastAction = { id: executed, label: op.kind === 'op' ? op.char : op.kind, detail };
    steps.push({
      stepIndex: steps.length,
      activeSpan: op.span,
      narration: detail,
      output,
      machineState: snapshot(),
    });
    executed += 1;
    if (executed >= limit) throw new StepLimitReached();
  };

  const pop = (): FalseValue => stack.pop() ?? { kind: 'number', value: 0 };
  const popNumber = (): number => {
    const value = pop();
    return value.kind === 'number' ? value.value : 0;
  };
  const pushNumber = (value: number) => stack.push({ kind: 'number', value });

  const runOps = (ops: FalseOp[], currentDepth: number) => {
    for (const op of ops) {
      depth = currentDepth;
      if (op.kind === 'number') {
        pushNumber(op.value);
        record(op, `Push ${op.value}.`);
      } else if (op.kind === 'block') {
        stack.push({ kind: 'block', ops: op.ops });
        record(op, `Push a lambda block with ${op.ops.length} operation${op.ops.length === 1 ? '' : 's'}.`);
      } else if (op.kind === 'store') {
        const value = pop();
        variables.set(op.name, value);
        record(op, `Store ${value.kind === 'number' ? value.value : '[λ]'} in ${op.name}.`);
      } else if (op.kind === 'fetch') {
        const value = variables.get(op.name) ?? { kind: 'number', value: 0 };
        stack.push(value);
        record(op, `Fetch ${op.name}: ${value.kind === 'number' ? value.value : '[λ]'}.`);
      } else if (op.kind === 'op') {
        const char = op.char;
        if (char === '+') {
          const b = popNumber();
          const a = popNumber();
          pushNumber(a + b);
          record(op, `${a} + ${b} = ${a + b}.`);
        } else if (char === '-') {
          const b = popNumber();
          const a = popNumber();
          pushNumber(a - b);
          record(op, `${a} - ${b} = ${a - b}.`);
        } else if (char === '*') {
          const b = popNumber();
          const a = popNumber();
          pushNumber(a * b);
          record(op, `${a} * ${b} = ${a * b}.`);
        } else if (char === '/') {
          const b = popNumber();
          const a = popNumber();
          const result = b === 0 ? 0 : Math.trunc(a / b);
          pushNumber(result);
          record(op, b === 0 ? 'Divide by zero, pushed 0.' : `${a} / ${b} = ${result}.`);
        } else if (char === '_') {
          const value = popNumber();
          pushNumber(-value);
          record(op, `Negate ${value} to ${-value}.`);
        } else if (char === '=') {
          const b = popNumber();
          const a = popNumber();
          pushNumber(a === b ? 1 : 0);
          record(op, `${a} = ${b} is ${a === b}.`);
        } else if (char === '>') {
          const b = popNumber();
          const a = popNumber();
          pushNumber(a > b ? 1 : 0);
          record(op, `${a} > ${b} is ${a > b}.`);
        } else if (char === '&') {
          const b = popNumber();
          const a = popNumber();
          pushNumber(a & b);
          record(op, `${a} & ${b} = ${a & b}.`);
        } else if (char === '|') {
          const b = popNumber();
          const a = popNumber();
          pushNumber(a | b);
          record(op, `${a} | ${b} = ${a | b}.`);
        } else if (char === '~') {
          const value = popNumber();
          pushNumber(~value);
          record(op, `~${value} = ${~value}.`);
        } else if (char === '$') {
          const value = stack[stack.length - 1] ?? { kind: 'number', value: 0 };
          stack.push(value);
          record(op, `Duplicate ${value.kind === 'number' ? value.value : '[λ]'}.`);
        } else if (char === '%') {
          const value = pop();
          record(op, `Drop ${value.kind === 'number' ? value.value : '[λ]'}.`);
        } else if (char === '\\') {
          const a = pop();
          const b = pop();
          stack.push(a, b);
          record(op, 'Swap the top two items.');
        } else if (char === '@') {
          const c = pop();
          const b = pop();
          const a = pop();
          stack.push(b, c, a);
          record(op, 'Rotate the top three items.');
        } else if (char === '.') {
          const value = popNumber();
          output += `${value} `;
          record(op, `Print the integer ${value}.`);
        } else if (char === ',') {
          const value = popNumber();
          output += String.fromCharCode(value & 255);
          record(op, `Print character code ${value & 255}.`);
        } else if (char === '!') {
          record(op, 'Execute the lambda block on top of the stack.');
          const value = pop();
          if (value.kind === 'block') runOps(value.ops, currentDepth + 1);
        } else if (char === '#') {
          record(op, 'Run the condition block, then the body block while it is true.');
          const body = pop();
          const condition = pop();
          if (body.kind === 'block' && condition.kind === 'block') {
            while (true) {
              runOps(condition.ops, currentDepth + 1);
              if (popNumber() === 0) break;
              runOps(body.ops, currentDepth + 1);
            }
          }
        } else {
          record(op, `"${char}" is not an operator in this subset.`);
        }
      }
    }
  };

  try {
    runOps(parsed.ops, 0);
    halted = true;
    lastAction = { id: executed, label: 'done', detail: 'The program ran out of operations.' };
    steps.push({
      stepIndex: steps.length,
      activeSpan: null,
      narration: lastAction.detail,
      output,
      machineState: snapshot(),
      isHalted: true,
    });
  } catch (error) {
    if (error instanceof StepLimitReached) {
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
      const message = error instanceof Error ? error.message : 'The program stopped.';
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
