import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

interface NumberToken {
  value: number;
  from: number;
  to: number;
}

export interface SubleqAction {
  id: number;
  kind: 'subtract' | 'add' | 'branch' | 'output' | 'input' | 'halt';
  label: string;
  detail: string;
}

export interface SubleqMachineState {
  memory: number[];
  pc: number;
  a: number | null;
  b: number | null;
  c: number | null;
  result: number | null;
  inputIndex: number;
  inputLength: number;
  lastAction: SubleqAction | null;
}

function tokenize(source: string): {
  tokens: NumberToken[];
  error?: string;
  span?: TokenSpan;
} {
  const tokens: NumberToken[] = [];
  let index = 0;

  while (index < source.length) {
    const char = source[index];

    if (/\s/.test(char)) {
      index += 1;
      continue;
    }

    if (char === ';') {
      while (index < source.length && source[index] !== '\n') index += 1;
      continue;
    }

    const start = index;
    if (char === '-') index += 1;
    if (!/\d/.test(source[index] ?? '')) {
      return {
        tokens,
        error: `Expected a number at character ${start + 1}, found "${char}".`,
        span: { from: start, to: start + 1 },
      };
    }

    while (index < source.length && /\d/.test(source[index])) index += 1;
    tokens.push({ value: Number(source.slice(start, index)), from: start, to: index });
  }

  return { tokens };
}

function emptyState(inputLength: number, memoryLength = 64): SubleqMachineState {
  return {
    memory: Array(memoryLength).fill(0),
    pc: 0,
    a: null,
    b: null,
    c: null,
    result: null,
    inputIndex: 0,
    inputLength,
    lastAction: null,
  };
}

function compileOiscTrace(
  code: string,
  input: string,
  maxSteps: number,
  mode: 'sub' | 'add',
): ExecutionStep<SubleqMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const tokenized = tokenize(code);

  if (tokenized.error) {
    return [
      {
        stepIndex: 0,
        activeSpan: tokenized.span ?? null,
        narration: `I can't run this yet: ${tokenized.error}`,
        output: '',
        machineState: emptyState(input.length),
        isHalted: true,
        error: tokenized.error,
      },
    ];
  }

  const memoryLength = Math.max(
    64,
    Math.ceil((tokenized.tokens.length + 32) / 16) * 16,
  );
  const memory = Array<number>(memoryLength).fill(0);
  const spans = Array<TokenSpan | null>(memoryLength).fill(null);

  for (let index = 0; index < tokenized.tokens.length; index += 1) {
    const token = tokenized.tokens[index];
    memory[index] = token.value;
    spans[index] = { from: token.from, to: token.to };
  }

  let pc = 0;
  let a: number | null = null;
  let b: number | null = null;
  let c: number | null = null;
  let result: number | null = null;
  let inputIndex = 0;
  let output = '';
  let lastAction: SubleqAction | null = null;
  let executed = 0;

  const snapshot = (): SubleqMachineState => ({
    memory: [...memory],
    pc,
    a,
    b,
    c,
    result,
    inputIndex,
    inputLength: input.length,
    lastAction,
  });

  const steps: ExecutionStep<SubleqMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'The program and its data share one memory array. The program counter starts at 0, and each instruction is three numbers: a, b, c.',
      output: '',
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

  if (tokenized.tokens.length === 0) {
    pushStep(null, 'Done. There are no instructions to run.', { isHalted: true });
    return steps;
  }

  while (pc >= 0 && pc + 2 < memory.length && executed < limit) {
    const instructionPc = pc;
    const currentA = memory[pc];
    const currentB = memory[pc + 1];
    const currentC = memory[pc + 2];
    a = currentA;
    b = currentB;
    c = currentC;
    result = null;

    const firstSpan = spans[pc];
    const thirdSpan = spans[pc + 2];
    const activeSpan =
      firstSpan && thirdSpan
        ? { from: firstSpan.from, to: thirdSpan.to }
        : (firstSpan ?? null);

    let narration = '';
    let error: string | undefined;
    let halted = false;
    let nextPc = pc + 3;
    let kind: SubleqAction['kind'] = mode === 'add' ? 'add' : 'subtract';

    if (currentA === -1) {
      kind = 'input';
      if (currentB < 0 || currentB >= memory.length) {
        error = `Input target mem[${currentB}] is outside memory.`;
        narration = error;
      } else {
        const hasInput = inputIndex < input.length;
        const charCode = hasInput ? input.charCodeAt(inputIndex) & 255 : 0;
        if (hasInput) inputIndex += 1;
        memory[currentB] = charCode;
        narration = hasInput
          ? `Read input character code ${charCode} into mem[${currentB}].`
          : `No input left, so store 0 in mem[${currentB}].`;

        if (currentC < 0) {
          halted = true;
          nextPc = instructionPc;
          narration += ' The c operand is negative, so halt after this.';
        }
      }
    } else if (currentB === -1) {
      kind = 'output';
      if (currentA < 0 || currentA >= memory.length) {
        error = `Output source mem[${currentA}] is outside memory.`;
        narration = error;
      } else {
        const charCode = memory[currentA];
        output += String.fromCharCode(charCode);
        narration = `Print mem[${currentA}] as a character (code ${charCode}).`;

        if (currentC < 0) {
          halted = true;
          nextPc = instructionPc;
          narration += ' The c operand is negative, so halt after this.';
        }
      }
    } else if (
      currentA < 0 ||
      currentA >= memory.length ||
      currentB < 0 ||
      currentB >= memory.length
    ) {
      error = `Instruction at ${instructionPc} points outside memory (a=${currentA}, b=${currentB}).`;
      narration = error;
    } else {
      const before = memory[currentB];
      result = mode === 'sub' ? before - memory[currentA] : before + memory[currentA];
      memory[currentB] = result;
      narration =
        mode === 'sub'
          ? `Subtract mem[${currentA}] (${memory[currentA]}) from mem[${currentB}] (${before}): ${before} - ${memory[currentA]} = ${result}.`
          : `Add mem[${currentA}] (${memory[currentA]}) to mem[${currentB}] (${before}): ${before} + ${memory[currentA]} = ${result}.`;

      if (result <= 0) {
        kind = 'branch';
        if (currentC < 0) {
          halted = true;
          nextPc = instructionPc;
          narration += ' The result is not positive and c is negative, so halt.';
        } else if (currentC >= memory.length) {
          error = `Jump target c=${currentC} is outside memory.`;
          narration += ' ' + error;
        } else {
          nextPc = currentC;
          narration += ` The result is not positive, so jump to ${currentC}.`;
        }
      } else {
        narration += ' The result is positive, so continue to the next instruction.';
      }
    }

    if (halted) kind = 'halt';
    pc = halted ? instructionPc : nextPc;

    lastAction = {
      id: executed,
      kind,
      label: `${currentA} ${currentB} ${currentC}`,
      detail: error ?? narration,
    };

    pushStep(activeSpan, narration, error ? { isHalted: true, error } : halted ? { isHalted: true } : {});
    executed += 1;

    if (error || halted) return steps;
  }

  if (executed >= limit && pc >= 0 && pc + 2 < memory.length) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true, error: message });
    return steps;
  }

  pushStep(
    null,
    `Done. The program counter left the program, and the machine touched ${memory.filter((value) => value !== 0).length} non-zero memory cells.`,
    { isHalted: true },
  );

  return steps;
}

export function compileSubleqTrace(
  code: string,
  input = '',
  maxSteps = 5000,
): ExecutionStep<SubleqMachineState>[] {
  return compileOiscTrace(code, input, maxSteps, 'sub');
}

export function compileAddleqTrace(
  code: string,
  input = '',
  maxSteps = 5000,
): ExecutionStep<SubleqMachineState>[] {
  return compileOiscTrace(code, input, maxSteps, 'add');
}
