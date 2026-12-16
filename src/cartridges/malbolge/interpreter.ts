import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export const MALBOLGE_MEMORY = 59049;
export const TERNARY_POW9 = 19683;
export const CRAZY_TABLE = [
  [1, 0, 0],
  [1, 0, 2],
  [2, 2, 1],
];

const ENCRYPT_TEXT =
  '5z]&gqtyfr$(we4{WP)H-Zn,[%\\3dL+Q;>U!pJS72FhOA1CB6v^=I_0/8|jsb9m<.TVac`uY*MK\'X~xDl}REokN:#?G"i@';
const ENCRYPT = Array.from(ENCRYPT_TEXT).map((char) => char.charCodeAt(0));

const OPCODE_NAMES: Record<number, string> = {
  4: 'jmp',
  5: 'out',
  23: 'in',
  39: 'rotr',
  40: 'movd',
  62: 'crz',
  68: 'nop',
  81: 'halt',
};

export interface MalbolgeCell {
  address: number;
  value: number;
  char: string;
}

export interface MalbolgeMutation {
  address: number;
  before: number;
  after: number;
}

export interface MalbolgeCrz {
  a: number;
  d: number;
  result: number;
}

export interface MalbolgeAction {
  id: number;
  label: string;
  detail: string;
}

export interface MalbolgeMachineState {
  a: number;
  c: number;
  d: number;
  instruction: number;
  opcode: string;
  dataCell: number;
  memory: MalbolgeCell[];
  lastMutation: MalbolgeMutation | null;
  crz: MalbolgeCrz | null;
  inputIndex: number;
  inputLength: number;
  halted: boolean;
  lastAction: MalbolgeAction | null;
}

export function toTernary(value: number): string {
  return Math.max(0, value).toString(3).padStart(10, '0');
}

export function crazy(a: number, b: number): number {
  let result = 0;
  let place = 1;
  let left = a;
  let right = b;

  for (let index = 0; index < 10; index += 1) {
    const aTrit = left % 3;
    const bTrit = right % 3;
    result += CRAZY_TABLE[bTrit][aTrit] * place;
    left = Math.floor(left / 3);
    right = Math.floor(right / 3);
    place *= 3;
  }

  return result;
}

function rotateRight(value: number): number {
  return Math.floor(value / 3) + (value % 3) * TERNARY_POW9;
}

function displayChar(value: number): string {
  return value >= 33 && value <= 126 ? String.fromCharCode(value) : '·';
}

function emptyState(inputLength = 0): MalbolgeMachineState {
  return {
    a: 0,
    c: 0,
    d: 0,
    instruction: 0,
    opcode: 'nop',
    dataCell: 0,
    memory: [],
    lastMutation: null,
    crz: null,
    inputIndex: 0,
    inputLength,
    halted: false,
    lastAction: null,
  };
}

export function compileMalbolgeTrace(
  code: string,
  input = '',
  maxSteps = 5000,
): ExecutionStep<MalbolgeMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const sourceChars: number[] = [];
  const sourceSpans: TokenSpan[] = [];

  for (let index = 0; index < code.length; index += 1) {
    const value = code.charCodeAt(index);
    if (/\s/.test(code[index])) continue;
    if (value < 33 || value > 126) {
      const message = `Malbolge source uses printable ASCII only. Found character code ${value}.`;
      return [
        {
          stepIndex: 0,
          activeSpan: { from: index, to: index + 1 },
          narration: message,
          output: '',
          machineState: emptyState(input.length),
          isHalted: true,
          error: message,
        },
      ];
    }
    sourceChars.push(value);
    sourceSpans.push({ from: index, to: index + 1 });
  }

  if (sourceChars.length > MALBOLGE_MEMORY) {
    const message = 'The source is longer than the 59049-word memory.';
    return [
      {
        stepIndex: 0,
        activeSpan: null,
        narration: message,
        output: '',
        machineState: emptyState(input.length),
        isHalted: true,
        error: message,
      },
    ];
  }

  const memory = Array<number>(MALBOLGE_MEMORY).fill(0);
  sourceChars.forEach((value, index) => {
    memory[index] = value;
  });

  for (let index = sourceChars.length; index < MALBOLGE_MEMORY; index += 1) {
    const previous = memory[index - 1] ?? 0;
    const secondPrevious = memory[index - 2] ?? 0;
    memory[index] = crazy(previous, secondPrevious);
  }

  let a = 0;
  let c = 0;
  let d = 0;
  let inputIndex = 0;
  let output = '';
  let lastAction: MalbolgeAction | null = null;
  let lastMutation: MalbolgeMutation | null = null;
  let crz: MalbolgeCrz | null = null;
  let instruction = 0;
  let opcode = 'nop';
  let dataCell = 0;
  let halted = false;
  let executed = 0;

  const memoryWindow = (): MalbolgeCell[] => {
    const cells: MalbolgeCell[] = [];
    for (let offset = -8; offset <= 8; offset += 1) {
      const address = (c + offset + MALBOLGE_MEMORY) % MALBOLGE_MEMORY;
      const value = memory[address];
      cells.push({ address, value, char: displayChar(value) });
    }
    return cells;
  };

  const snapshot = (): MalbolgeMachineState => ({
    a,
    c,
    d,
    instruction,
    opcode,
    dataCell,
    memory: memoryWindow(),
    lastMutation,
    crz,
    inputIndex,
    inputLength: input.length,
    halted,
    lastAction,
  });

  const steps: ExecutionStep<MalbolgeMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'The source is loaded into ternary memory. A, C, and D all start at 0. Each executed cell will scramble itself before the pointers move.',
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
  };

  while (!halted && executed < limit) {
    const instructionAddress = c;
    instruction = (memory[c] + c) % 94;
    opcode = OPCODE_NAMES[instruction] ?? 'nop';
    lastMutation = null;
    crz = null;
    let narration = '';
    let shouldHalt = false;

    if (instruction === 4) {
      c = memory[d];
      narration = `jmp: C becomes mem[D] = ${c}.`;
    } else if (instruction === 5) {
      const char = a % 256;
      output += String.fromCharCode(char);
      narration = `out: print character code ${char}.`;
    } else if (instruction === 23) {
      if (inputIndex < input.length) {
        a = input.charCodeAt(inputIndex);
        inputIndex += 1;
        narration = `in: read character code ${a}.`;
      } else {
        a = MALBOLGE_MEMORY - 1;
        narration = 'in: no input left, so A becomes the all-twos value 59048.';
      }
    } else if (instruction === 39) {
      const before = memory[d];
      const after = rotateRight(before);
      memory[d] = after;
      a = after;
      narration = `rotr: rotate mem[D] right from ${before} to ${after}, and copy it to A.`;
    } else if (instruction === 40) {
      d = memory[d];
      narration = `movd: D becomes mem[D] = ${d}.`;
    } else if (instruction === 62) {
      const aBefore = a;
      const dBefore = memory[d];
      const result = crazy(aBefore, dBefore);
      a = result;
      memory[d] = result;
      crz = { a: aBefore, d: dBefore, result };
      narration = `crz: combine A (${aBefore}) with mem[D] (${dBefore}) trit by trit. The result is ${result}.`;
    } else if (instruction === 81) {
      shouldHalt = true;
      halted = true;
      narration = 'halt: stop before enciphering or incrementing.';
    } else {
      narration = 'nop: do nothing for this instruction.';
    }

    dataCell = memory[d];
    const span = sourceSpans[instructionAddress] ?? null;

    if (shouldHalt) {
      lastAction = { id: executed, label: opcode, detail: narration };
      pushStep(span, narration, { isHalted: true });
      return steps;
    }

    const before = memory[c];
    if (before < 33 || before > 126) {
      narration += ` mem[${c}] is outside the printable cipher range, so it is left unchanged.`;
    } else {
      const after = ENCRYPT[before - 33];
      memory[c] = after;
      lastMutation = { address: c, before, after };
      narration += ` mem[${c}] is enciphered from ${before} (${displayChar(before)}) to ${after} (${displayChar(after)}).`;
    }

    c = (c + 1) % MALBOLGE_MEMORY;
    d = (d + 1) % MALBOLGE_MEMORY;
    lastAction = { id: executed, label: opcode, detail: narration };
    pushStep(span, narration);
    executed += 1;
  }

  if (!halted && executed >= limit) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true, error: message });
  }

  return steps;
}
