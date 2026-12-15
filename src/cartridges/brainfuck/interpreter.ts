import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export const BRAINFUCK_TAPE_SIZE = 30000;

export interface BrainfuckAction {
  id: number;
  char: string;
  label: string;
  detail: string;
}

export interface BrainfuckMachineState {
  pointer: number;
  /** Sparse tape: only non-zero cells are stored. Every other cell reads as 0. */
  cells: Record<number, number>;
  minVisited: number;
  maxVisited: number;
  inputIndex: number;
  inputLength: number;
  lastAction: BrainfuckAction | null;
}

const COMMANDS = new Set(['>', '<', '+', '-', '.', ',', '[', ']']);

function isCommand(char: string): boolean {
  return COMMANDS.has(char);
}

function readCell(cells: Record<number, number>, index: number): number {
  return cells[index] ?? 0;
}

function describeChar(value: number): string {
  if (value === 10) return 'newline';
  if (value === 9) return 'tab';
  if (value === 13) return 'carriage return';
  if (value >= 32 && value <= 126) return `'${String.fromCharCode(value)}'`;
  return 'a non-printable character';
}

function initialState(inputLength: number): BrainfuckMachineState {
  return {
    pointer: 0,
    cells: {},
    minVisited: 0,
    maxVisited: 0,
    inputIndex: 0,
    inputLength,
    lastAction: null,
  };
}

function buildBracketMap(code: string): { map: Map<number, number>; error?: string; span?: TokenSpan } {
  const map = new Map<number, number>();
  const stack: number[] = [];

  for (let index = 0; index < code.length; index += 1) {
    const char = code[index];
    if (char === '[') stack.push(index);
    if (char === ']') {
      const opening = stack.pop();
      if (opening === undefined) {
        return {
          map,
          error: `The closing bracket at character ${index + 1} has no matching opening bracket.`,
          span: { from: index, to: index + 1 },
        };
      }
      map.set(opening, index);
      map.set(index, opening);
    }
  }

  if (stack.length > 0) {
    const opening = stack[stack.length - 1];
    return {
      map,
      error: `The opening bracket at character ${opening + 1} is never closed.`,
      span: { from: opening, to: opening + 1 },
    };
  }

  return { map };
}

export function compileBrainfuckTrace(
  code: string,
  input = '',
  maxSteps = 5000,
): ExecutionStep<BrainfuckMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const brackets = buildBracketMap(code);

  const initial = initialState(input.length);

  if (brackets.error) {
    return [
      {
        stepIndex: 0,
        activeSpan: brackets.span ?? null,
        narration: `I can't run this yet: ${brackets.error}`,
        output: '',
        machineState: initial,
        isHalted: true,
        error: brackets.error,
      },
    ];
  }

  const steps: ExecutionStep<BrainfuckMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'The tape starts empty and the pointer is on cell 0. Press play or step forward to run the program.',
      output: '',
      machineState: initial,
    },
  ];

  let pointer = 0;
  let cells: Record<number, number> = {};
  let minVisited = 0;
  let maxVisited = 0;
  let inputIndex = 0;
  let output = '';
  let lastAction: BrainfuckAction | null = null;
  let executed = 0;
  let ip = 0;

  const snapshot = (): BrainfuckMachineState => ({
    pointer,
    cells: { ...cells },
    minVisited,
    maxVisited,
    inputIndex,
    inputLength: input.length,
    lastAction,
  });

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
  };

  while (ip < code.length && executed < limit) {
    const char = code[ip];
    if (!isCommand(char)) {
      ip += 1;
      continue;
    }

    const span: TokenSpan = { from: ip, to: ip + 1 };
    const value = readCell(cells, pointer);
    let narration = '';
    let nextIp = ip + 1;
    let error: string | undefined;

    switch (char) {
      case '>': {
        const next = pointer + 1;
        if (next >= BRAINFUCK_TAPE_SIZE) {
          error = `The pointer ran past the end of the ${BRAINFUCK_TAPE_SIZE}-cell tape.`;
          narration = error;
        } else {
          pointer = next;
          minVisited = Math.min(minVisited, pointer);
          maxVisited = Math.max(maxVisited, pointer);
          narration = `Move the pointer one cell right, to cell ${pointer}.`;
        }
        break;
      }
      case '<': {
        const next = pointer - 1;
        if (next < 0) {
          error = 'The pointer ran off the left edge of the tape.';
          narration = error;
        } else {
          pointer = next;
          minVisited = Math.min(minVisited, pointer);
          maxVisited = Math.max(maxVisited, pointer);
          narration = `Move the pointer one cell left, to cell ${pointer}.`;
        }
        break;
      }
      case '+': {
        const next = (value + 1) % 256;
        if (next === 0) delete cells[pointer];
        else cells[pointer] = next;
        narration =
          value === 255
            ? `Increment cell ${pointer} from 255 to 0, wrapping around like a byte.`
            : `Increment cell ${pointer} from ${value} to ${next}.`;
        break;
      }
      case '-': {
        const next = (value + 255) % 256;
        if (next === 0) delete cells[pointer];
        else cells[pointer] = next;
        narration =
          value === 0
            ? `Decrement cell ${pointer} from 0 to 255, wrapping around like a byte.`
            : `Decrement cell ${pointer} from ${value} to ${next}.`;
        break;
      }
      case '.': {
        const printed = String.fromCharCode(value);
        output += printed;
        narration = `Print ${describeChar(value)} from cell ${pointer} (ASCII ${value}).`;
        break;
      }
      case ',': {
        if (inputIndex < input.length) {
          const codePoint = input.charCodeAt(inputIndex) & 255;
          inputIndex += 1;
          if (codePoint === 0) delete cells[pointer];
          else cells[pointer] = codePoint;
          narration = `Read ${describeChar(codePoint)} from the input into cell ${pointer} (ASCII ${codePoint}).`;
        } else {
          delete cells[pointer];
          narration = `The input is empty, so store 0 in cell ${pointer}.`;
        }
        break;
      }
      case '[': {
        const match = brackets.map.get(ip);
        if (value === 0) {
          nextIp = match === undefined ? ip + 1 : match + 1;
          narration = `Cell ${pointer} is 0, so skip the loop and jump past its matching ].`;
        } else {
          narration = `Cell ${pointer} is ${value}, so enter the loop.`;
        }
        break;
      }
      case ']': {
        const match = brackets.map.get(ip);
        if (value !== 0) {
          nextIp = match === undefined ? ip : match;
          narration = `Cell ${pointer} is ${value}, so jump back to the matching [ and test again.`;
        } else {
          narration = `Cell ${pointer} is 0, so leave the loop.`;
        }
        break;
      }
      default:
        break;
    }

    lastAction = {
      id: executed,
      char,
      label: char,
      detail: error ?? narration,
    };

    pushStep(span, narration, error ? { isHalted: true, error } : {});
    executed += 1;

    if (error) return steps;
    ip = nextIp;
  }

  if (ip < code.length && executed >= limit) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true, error: message });
    return steps;
  }

  pushStep(
    null,
    `Done. The pointer ended on cell ${pointer}, and the program touched cells ${minVisited} to ${maxVisited}.`,
    { isHalted: true },
  );

  return steps;
}
