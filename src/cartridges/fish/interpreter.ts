import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export interface FishAction {
  id: number;
  char: string;
  label: string;
  detail: string;
}

export interface FishMachineState {
  grid: string[];
  width: number;
  height: number;
  ip: { x: number; y: number };
  direction: number;
  stack: number[];
  register: number;
  lastAction: FishAction | null;
  halted: boolean;
}

const DIRS = [
  { dx: 1, dy: 0, name: 'E' },
  { dx: 0, dy: 1, name: 'S' },
  { dx: -1, dy: 0, name: 'W' },
  { dx: 0, dy: -1, name: 'N' },
];

function emptyState(): FishMachineState {
  return {
    grid: [],
    width: 0,
    height: 0,
    ip: { x: 0, y: 0 },
    direction: 0,
    stack: [],
    register: 0,
    lastAction: null,
    halted: false,
  };
}

export function compileFishTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<FishMachineState>[] {
  if (!code.trim()) {
    const message = 'The ocean is empty. Add a > and some instructions.';
    return [
      {
        stepIndex: 0,
        activeSpan: null,
        narration: message,
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: message,
      },
    ];
  }

  const lines = code.split('\n');
  const height = Math.max(1, lines.length);
  const width = Math.max(1, ...lines.map((line) => line.length));
  const grid = Array.from({ length: height }, (_, y) => (lines[y] ?? '').padEnd(width, ' '));
  const limit = Math.max(1, maxSteps);
  let ip = { x: 0, y: 0 };
  let direction = 0;
  const stack: number[] = [];
  let register = 0;
  let output = '';
  let lastAction: FishAction | null = null;
  let halted = false;
  let executed = 0;

  const snapshot = (): FishMachineState => ({
    grid: [...grid],
    width,
    height,
    ip: { ...ip },
    direction,
    stack: [...stack],
    register,
    lastAction,
    halted,
  });

  const steps: ExecutionStep<FishMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'The fish starts at the top left, facing east. The grid wraps at every edge and the stack starts empty.',
      output,
      machineState: snapshot(),
    },
  ];

  const push = (value: number) => stack.push(value | 0);
  const pop = (): number => stack.pop() ?? 0;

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

  while (!halted && executed < limit) {
    const char = grid[ip.y]?.[ip.x] ?? ' ';
    const span: TokenSpan = {
      from: lines[ip.y]?.slice(0, ip.x).length ?? 0,
      to: (lines[ip.y]?.slice(0, ip.x).length ?? 0) + 1,
    };
    let moves = 1;
    let narration = '';

    if (char >= '0' && char <= '9') {
      push(Number(char));
      narration = `Push ${char}.`;
    } else if (char >= 'a' && char <= 'f') {
      const value = char.charCodeAt(0) - 87;
      push(value);
      narration = `Push hex ${char} = ${value}.`;
    } else if (char === '>') {
      direction = 0;
      narration = 'Swim east.';
    } else if (char === 'v') {
      direction = 1;
      narration = 'Swim south.';
    } else if (char === '<') {
      direction = 2;
      narration = 'Swim west.';
    } else if (char === '^') {
      direction = 3;
      narration = 'Swim north.';
    } else if (char === '+') {
      const b = pop();
      const a = pop();
      push(a + b);
      narration = `${a} + ${b} = ${a + b}.`;
    } else if (char === '-') {
      const b = pop();
      const a = pop();
      push(a - b);
      narration = `${a} - ${b} = ${a - b}.`;
    } else if (char === '*') {
      const b = pop();
      const a = pop();
      push(a * b);
      narration = `${a} * ${b} = ${a * b}.`;
    } else if (char === ':') {
      const value = stack[stack.length - 1] ?? 0;
      push(value);
      narration = `Duplicate ${value}.`;
    } else if (char === '~') {
      const a = pop();
      const b = pop();
      push(a);
      push(b);
      narration = 'Swap the top two.';
    } else if (char === '$') {
      const c = pop();
      const b = pop();
      const a = pop();
      push(b);
      push(c);
      push(a);
      narration = 'Rotate the top three.';
    } else if (char === 'r') {
      stack.reverse();
      narration = 'Reverse the stack.';
    } else if (char === 'l') {
      push(stack.length);
      narration = `Push the stack length ${stack.length}.`;
    } else if (char === '&') {
      const top = pop();
      push(register);
      register = top;
      narration = `Swap the register with ${top}. Register is now ${register}.`;
    } else if (char === 'n') {
      const value = pop();
      output += `${value} `;
      narration = `Print the number ${value}.`;
    } else if (char === 'o') {
      const value = pop();
      output += String.fromCharCode(value & 255);
      narration = `Print character code ${value & 255}.`;
    } else if (char === ';') {
      halted = true;
      narration = 'Halt.';
    } else if (char === '?') {
      const value = pop();
      if (value === 0) {
        moves = 2;
        narration = 'The value is 0, so skip the next cell.';
      } else {
        narration = `The value is ${value}, so continue.`;
      }
    } else if (char === '#') {
      moves = 2;
      narration = 'Bridge over the next cell.';
    } else if (char === '_') {
      const value = pop();
      direction = value === 0 ? 0 : 2;
      narration = value === 0 ? 'Zero, swim east.' : 'Non-zero, swim west.';
    } else if (char === '|') {
      const value = pop();
      direction = value === 0 ? 1 : 3;
      narration = value === 0 ? 'Zero, swim south.' : 'Non-zero, swim north.';
    } else if (char === '/') {
      direction = direction === 0 ? 3 : direction === 3 ? 0 : direction === 2 ? 1 : 2;
      narration = `Mirror / turns the fish to ${DIRS[direction].name}.`;
    } else if (char === '\\') {
      direction = direction === 0 ? 1 : direction === 1 ? 0 : direction === 2 ? 3 : 2;
      narration = `Mirror \\ turns the fish to ${DIRS[direction].name}.`;
    } else {
      narration = `${JSON.stringify(char)} is a no-op.`;
    }

    lastAction = { id: executed, char, label: char, detail: narration };
    if (!halted) {
      const dir = DIRS[direction];
      ip = {
        x: (ip.x + dir.dx * moves + width) % width,
        y: (ip.y + dir.dy * moves + height) % height,
      };
    }
    pushStep(span, narration, halted ? { isHalted: true } : {});
    if (halted) return steps;
  }

  if (executed >= limit) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true, error: message });
    return steps;
  }

  return steps;
}
