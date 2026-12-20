import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export interface TurtleSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface TurtleState {
  x: number;
  y: number;
  heading: number;
  penDown: boolean;
}

export interface TurtleAction {
  id: number;
  label: string;
  detail: string;
}

export interface TurtleMachineState {
  turtle: TurtleState;
  segments: TurtleSegment[];
  stack: number[];
  lastAction: TurtleAction | null;
  halted: boolean;
}

type TurtleInstruction =
  | { kind: 'number'; value: number; span: TokenSpan }
  | { kind: 'op'; op: string; span: TokenSpan }
  | { kind: 'rep'; count: number | null; body: TurtleInstruction[]; span: TokenSpan };

class TurtleStepLimit extends Error {}

interface TurtleToken {
  text: string;
  span: TokenSpan;
}

function tokenize(code: string): TurtleToken[] {
  const tokens: TurtleToken[] = [];
  const pattern = /-?\d+|[A-Za-z]+|\[|\]/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(code)) !== null) {
    tokens.push({ text: match[0], span: { from: match.index, to: match.index + match[0].length } });
  }
  return tokens;
}

function parseBlock(
  tokens: TurtleToken[],
  start: number,
  inRepeat: boolean,
): { instructions: TurtleInstruction[]; index: number } {
  const instructions: TurtleInstruction[] = [];
  let index = start;

  while (index < tokens.length) {
    const token = tokens[index];
    if (token.text === ']') {
      if (!inRepeat) throw new Error('Unexpected ].');
      return { instructions, index: index + 1 };
    }

    if (/^-?\d+$/.test(token.text)) {
      instructions.push({ kind: 'number', value: Number(token.text), span: token.span });
      index += 1;
      continue;
    }

    const word = token.text.toUpperCase();
    if (word === 'REP') {
      const from = token.span.from;
      index += 1;
      let count: number | null = null;
      if (tokens[index] && /^-?\d+$/.test(tokens[index].text)) {
        count = Number(tokens[index].text);
        index += 1;
      }
      if (tokens[index]?.text !== '[') throw new Error('REP needs a [ block ].');
      const body = parseBlock(tokens, index + 1, true);
      index = body.index;
      instructions.push({
        kind: 'rep',
        count,
        body: body.instructions,
        span: { from, to: tokens[index - 1]?.span.to ?? from },
      });
      continue;
    }

    instructions.push({ kind: 'op', op: word, span: token.span });
    index += 1;
  }

  if (inRepeat) throw new Error('This REP block is missing its closing ].');
  return { instructions, index };
}

function emptyState(): TurtleMachineState {
  return {
    turtle: { x: 0, y: 0, heading: 0, penDown: true },
    segments: [],
    stack: [],
    lastAction: null,
    halted: false,
  };
}

export function compileTurtleStackTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<TurtleMachineState>[] {
  let instructions: TurtleInstruction[];
  try {
    instructions = parseBlock(tokenize(code), 0, false).instructions;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not parse the turtle program.';
    return [
      {
        stepIndex: 0,
        activeSpan: null,
        narration: `I can't draw this yet: ${message}`,
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: message,
      },
    ];
  }

  const limit = Math.max(1, maxSteps);
  const turtle: TurtleState = { x: 0, y: 0, heading: 0, penDown: true };
  const segments: TurtleSegment[] = [];
  const stack: number[] = [];
  let lastAction: TurtleAction | null = null;
  let halted = false;
  let executed = 0;

  const snapshot = (): TurtleMachineState => ({
    turtle: { ...turtle },
    segments: segments.map((segment) => ({ ...segment })),
    stack: [...stack],
    lastAction,
    halted,
  });

  const steps: ExecutionStep<TurtleMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'The turtle starts at (0, 0), heading east, with the pen down and an empty parameter stack.',
      output: '',
      machineState: snapshot(),
    },
  ];

  const record = (span: TokenSpan, detail: string) => {
    lastAction = { id: executed, label: 'turtle', detail };
    steps.push({
      stepIndex: steps.length,
      activeSpan: span,
      narration: detail,
      output: '',
      machineState: snapshot(),
    });
    executed += 1;
    if (executed >= limit) throw new TurtleStepLimit();
  };

  const pop = (): number => stack.pop() ?? 0;

  const run = (list: TurtleInstruction[]) => {
    for (const instruction of list) {
      if (instruction.kind === 'number') {
        stack.push(instruction.value);
        record(instruction.span, `Push ${instruction.value}.`);
      } else if (instruction.kind === 'rep') {
        const times = instruction.count ?? pop();
        record(instruction.span, `Repeat the block ${times} time${times === 1 ? '' : 's'}.`);
        for (let index = 0; index < Math.max(0, times); index += 1) run(instruction.body);
      } else {
        const op = instruction.op;
        if (op === 'FD' || op === 'BK') {
          const distance = pop();
          const sign = op === 'FD' ? 1 : -1;
          const radians = (turtle.heading * Math.PI) / 180;
          const nextX = turtle.x + Math.cos(radians) * distance * sign;
          const nextY = turtle.y + Math.sin(radians) * distance * sign;
          if (turtle.penDown) {
            segments.push({ x1: turtle.x, y1: turtle.y, x2: nextX, y2: nextY });
          }
          turtle.x = nextX;
          turtle.y = nextY;
          record(instruction.span, `${op} ${distance} to (${nextX.toFixed(1)}, ${nextY.toFixed(1)}).`);
        } else if (op === 'RT' || op === 'LT') {
          const angle = pop();
          turtle.heading += op === 'RT' ? angle : -angle;
          record(instruction.span, `${op} ${angle} degrees. Heading is ${turtle.heading}.`);
        } else if (op === 'PU' || op === 'PD') {
          turtle.penDown = op === 'PD';
          record(instruction.span, `Pen ${turtle.penDown ? 'down' : 'up'}.`);
        } else if (op === 'DUP') {
          const value = stack[stack.length - 1] ?? 0;
          stack.push(value);
          record(instruction.span, `DUP ${value}.`);
        } else if (op === 'ADD') {
          const b = pop();
          const a = pop();
          stack.push(a + b);
          record(instruction.span, `${a} + ${b} = ${a + b}.`);
        } else {
          record(instruction.span, `${op} is not a turtle command in this subset.`);
        }
      }
    }
  };

  try {
    run(instructions);
    halted = true;
    lastAction = { id: executed, label: 'done', detail: `Drew ${segments.length} segment${segments.length === 1 ? '' : 's'}.` };
    steps.push({
      stepIndex: steps.length,
      activeSpan: null,
      narration: lastAction.detail,
      output: '',
      machineState: snapshot(),
      isHalted: true,
    });
  } catch (error) {
    if (error instanceof TurtleStepLimit) {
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
      const message = error instanceof Error ? error.message : 'The turtle stopped.';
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
