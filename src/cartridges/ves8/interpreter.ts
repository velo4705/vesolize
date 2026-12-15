import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

const MEMORY_SIZE = 256;

type OperandKind = 'none' | 'address' | 'immediateOrAddress' | 'target';

const SPECS: Record<string, OperandKind> = {
  LDA: 'immediateOrAddress',
  STA: 'address',
  ADD: 'immediateOrAddress',
  SUB: 'immediateOrAddress',
  CMP: 'immediateOrAddress',
  INC: 'none',
  DEC: 'none',
  JMP: 'target',
  JZ: 'target',
  JNZ: 'target',
  JC: 'target',
  OUT: 'none',
  OUTN: 'none',
  HLT: 'none',
  NOP: 'none',
};

export interface Ves8Flags {
  zero: boolean;
  negative: boolean;
  carry: boolean;
}

export interface Ves8Action {
  id: number;
  mnemonic: string;
  detail: string;
  readAddress?: number;
  writeAddress?: number;
}

export interface Ves8ProgramLine {
  index: number;
  label?: string;
  text: string;
}

export interface Ves8MachineState {
  a: number;
  pc: number;
  flags: Ves8Flags;
  memory: number[];
  program: Ves8ProgramLine[];
  lastInstructionIndex: number | null;
  lastAction: Ves8Action | null;
  halted: boolean;
}

interface ParsedInstruction {
  index: number;
  label?: string;
  text: string;
  mnemonic: string;
  mode?: 'immediate' | 'address';
  value?: number;
  target?: number;
  targetLabel?: string;
  span: TokenSpan;
  sourceLine: number;
}

interface ParseResult {
  instructions: ParsedInstruction[];
  error?: string;
  span?: TokenSpan;
}

function toByte(value: number): number {
  return ((value % 256) + 256) % 256;
}

function parseNumber(text: string): number | null {
  if (/^-?\d+$/.test(text)) return Number(text);
  if (/^0x[0-9a-f]+$/i.test(text)) return Number.parseInt(text.slice(2), 16);
  if (/^\$[0-9a-f]+$/i.test(text)) return Number.parseInt(text.slice(1), 16);
  return null;
}

function lineOffsets(source: string): number[] {
  const offsets: number[] = [];
  let offset = 0;
  for (const line of source.split('\n')) {
    offsets.push(offset);
    offset += line.length + 1;
  }
  return offsets;
}

function parseProgram(source: string): ParseResult {
  const lines = source.split('\n');
  const offsets = lineOffsets(source);
  const instructions: ParsedInstruction[] = [];
  const labels = new Map<string, number>();
  let pendingLabel: string | undefined;

  for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
    const raw = lines[lineIndex];
    const commentIndex = raw.indexOf(';');
    const content = commentIndex >= 0 ? raw.slice(0, commentIndex) : raw;
    if (!content.trim()) continue;

    let working = content;
    let consumed = 0;
    let lineLabel: string | undefined;
    const labelMatch = working.match(/^\s*([A-Za-z_]\w*):/);

    if (labelMatch) {
      lineLabel = labelMatch[1];
      if (labels.has(lineLabel)) {
        const from = offsets[lineIndex] + (labelMatch.index ?? 0);
        return {
          instructions,
          error: `Label ${lineLabel} is defined twice.`,
          span: { from, to: from + lineLabel.length },
        };
      }
      labels.set(lineLabel, instructions.length);
      consumed = labelMatch[0].length;
      working = working.slice(consumed);
    }

    if (!working.trim()) {
      if (lineLabel) pendingLabel = lineLabel;
      continue;
    }

    const startInWorking = working.search(/\S/);
    const instructionStart = consumed + startInWorking;
    const instructionText = content.slice(instructionStart).trimEnd();
    const parts = instructionText.split(/\s+/);
    const mnemonic = parts[0].toUpperCase();
    const operand = parts.slice(1).join(' ').trim();
    const spec = SPECS[mnemonic];
    const span: TokenSpan = {
      from: offsets[lineIndex] + instructionStart,
      to: offsets[lineIndex] + instructionStart + instructionText.length,
    };

    if (!spec) {
      return { instructions, error: `Unknown instruction ${parts[0]}.`, span };
    }

    if (spec === 'none' && operand) {
      return { instructions, error: `${mnemonic} does not take an operand.`, span };
    }

    if (spec !== 'none' && !operand) {
      return { instructions, error: `${mnemonic} needs an operand.`, span };
    }

    const instruction: ParsedInstruction = {
      index: instructions.length,
      label: lineLabel ?? pendingLabel,
      text: instructionText,
      mnemonic,
      span,
      sourceLine: lineIndex,
    };
    pendingLabel = undefined;

    if (spec === 'immediateOrAddress') {
      if (operand.startsWith('#')) {
        const value = parseNumber(operand.slice(1));
        if (value === null || value < 0 || value > 255) {
          return { instructions, error: `Immediate ${operand} must be 0 to 255.`, span };
        }
        instruction.mode = 'immediate';
        instruction.value = value;
      } else {
        const value = parseNumber(operand);
        if (value === null || value < 0 || value >= MEMORY_SIZE) {
          return {
            instructions,
            error: `Memory address ${operand} must be 0 to ${MEMORY_SIZE - 1}.`,
            span,
          };
        }
        instruction.mode = 'address';
        instruction.value = value;
      }
    } else if (spec === 'address') {
      const value = parseNumber(operand);
      if (value === null || value < 0 || value >= MEMORY_SIZE) {
        return {
          instructions,
          error: `Memory address ${operand} must be 0 to ${MEMORY_SIZE - 1}.`,
          span,
        };
      }
      instruction.mode = 'address';
      instruction.value = value;
    } else if (spec === 'target') {
      const numeric = parseNumber(operand);
      if (numeric !== null) instruction.target = numeric;
      else instruction.targetLabel = operand;
    }

    instructions.push(instruction);
  }

  if (instructions.length === 0) {
    return { instructions, error: 'The program has no instructions.' };
  }

  for (const instruction of instructions) {
    if (instruction.targetLabel) {
      const target = labels.get(instruction.targetLabel);
      if (target === undefined) {
        return {
          instructions,
          error: `Jump label ${instruction.targetLabel} is not defined.`,
          span: instruction.span,
        };
      }
      instruction.target = target;
    }

    if (
      instruction.mnemonic === 'JMP' ||
      instruction.mnemonic === 'JZ' ||
      instruction.mnemonic === 'JNZ' ||
      instruction.mnemonic === 'JC'
    ) {
      if (
        instruction.target === undefined ||
        instruction.target < 0 ||
        instruction.target >= instructions.length
      ) {
        return {
          instructions,
          error: `Jump target ${instruction.target ?? '?'} is outside the program.`,
          span: instruction.span,
        };
      }
    }
  }

  return { instructions };
}

function emptyState(program: Ves8ProgramLine[] = []): Ves8MachineState {
  return {
    a: 0,
    pc: 0,
    flags: { zero: true, negative: false, carry: false },
    memory: Array<number>(MEMORY_SIZE).fill(0),
    program,
    lastInstructionIndex: null,
    lastAction: null,
    halted: false,
  };
}

function flagSummary(flags: Ves8Flags): string {
  return `Z ${flags.zero ? 'on' : 'off'}, N ${flags.negative ? 'on' : 'off'}, C ${flags.carry ? 'on' : 'off'}`;
}

export function compileVes8Trace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<Ves8MachineState>[] {
  const limit = Math.max(1, maxSteps);
  const parsed = parseProgram(code);

  if (parsed.error) {
    return [
      {
        stepIndex: 0,
        activeSpan: parsed.span ?? null,
        narration: `I can't assemble this yet: ${parsed.error}`,
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  const instructions = parsed.instructions;
  const program: Ves8ProgramLine[] = instructions.map((instruction) => ({
    index: instruction.index,
    label: instruction.label,
    text: instruction.text,
  }));

  let a = 0;
  let pc = 0;
  let flags: Ves8Flags = { zero: true, negative: false, carry: false };
  const memory = Array<number>(MEMORY_SIZE).fill(0);
  let output = '';
  let lastAction: Ves8Action | null = null;
  let lastInstructionIndex: number | null = null;
  let halted = false;
  let executed = 0;

  const snapshot = (): Ves8MachineState => ({
    a,
    pc,
    flags: { ...flags },
    memory: [...memory],
    program: program.map((line) => ({ ...line })),
    lastInstructionIndex,
    lastAction,
    halted,
  });

  const steps: ExecutionStep<Ves8MachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'The VES-8 has one 8-bit accumulator, 256 bytes of memory, a program counter, and three flags. Press play or step forward.',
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

  while (pc >= 0 && pc < instructions.length && executed < limit) {
    const instruction = instructions[pc];
    lastInstructionIndex = pc;
    pc += 1;

    let narration = '';
    let readAddress: number | undefined;
    let writeAddress: number | undefined;

    const setFlags = (result: number, carry: boolean) => {
      flags = {
        zero: result === 0,
        negative: (result & 128) !== 0,
        carry,
      };
    };

    const operandValue = (): number => {
      if (instruction.mode === 'immediate') return instruction.value ?? 0;
      const address = instruction.value ?? 0;
      readAddress = address;
      return memory[address] ?? 0;
    };

    switch (instruction.mnemonic) {
      case 'LDA': {
        if (instruction.mode === 'immediate') {
          a = instruction.value ?? 0;
          narration = `Load ${a} into the accumulator.`;
        } else {
          const address = instruction.value ?? 0;
          a = memory[address] ?? 0;
          readAddress = address;
          narration = `Load mem[${address}] (${a}) into the accumulator.`;
        }
        break;
      }
      case 'STA': {
        const address = instruction.value ?? 0;
        memory[address] = a;
        writeAddress = address;
        narration = `Store the accumulator (${a}) into mem[${address}].`;
        break;
      }
      case 'ADD': {
        const operand = operandValue();
        const before = a;
        const sum = before + operand;
        const result = toByte(sum);
        a = result;
        setFlags(result, sum > 255);
        narration = `Add ${operand} to ${before}: ${before} + ${operand} = ${result}. Flags: ${flagSummary(flags)}.`;
        break;
      }
      case 'SUB': {
        const operand = operandValue();
        const before = a;
        const difference = before - operand;
        const result = toByte(difference);
        a = result;
        setFlags(result, difference < 0);
        narration = `Subtract ${operand} from ${before}: ${before} - ${operand} = ${result}. Flags: ${flagSummary(flags)}.`;
        break;
      }
      case 'CMP': {
        const operand = operandValue();
        const difference = a - operand;
        const result = toByte(difference);
        setFlags(result, difference < 0);
        narration = `Compare ${a} with ${operand}. Flags: ${flagSummary(flags)}. A is unchanged.`;
        break;
      }
      case 'INC': {
        const result = toByte(a + 1);
        const raw = a + 1;
        a = result;
        setFlags(result, raw > 255);
        narration = `Increment the accumulator to ${a}. Flags: ${flagSummary(flags)}.`;
        break;
      }
      case 'DEC': {
        const raw = a - 1;
        const result = toByte(raw);
        a = result;
        setFlags(result, raw < 0);
        narration = `Decrement the accumulator to ${a}. Flags: ${flagSummary(flags)}.`;
        break;
      }
      case 'JMP': {
        pc = instruction.target ?? pc;
        narration = `Jump to instruction ${pc}.`;
        break;
      }
      case 'JZ': {
        if (flags.zero) {
          pc = instruction.target ?? pc;
          narration = `The zero flag is on, so jump to instruction ${pc}.`;
        } else {
          narration = 'The zero flag is off, so continue.';
        }
        break;
      }
      case 'JNZ': {
        if (!flags.zero) {
          pc = instruction.target ?? pc;
          narration = `The zero flag is off, so jump to instruction ${pc}.`;
        } else {
          narration = 'The zero flag is on, so continue.';
        }
        break;
      }
      case 'JC': {
        if (flags.carry) {
          pc = instruction.target ?? pc;
          narration = `The carry flag is on, so jump to instruction ${pc}.`;
        } else {
          narration = 'The carry flag is off, so continue.';
        }
        break;
      }
      case 'OUT': {
        output += String.fromCharCode(a);
        narration = `Print '${String.fromCharCode(a)}' from the accumulator.`;
        break;
      }
      case 'OUTN': {
        output += `${a} `;
        narration = `Print the accumulator as a number: ${a}.`;
        break;
      }
      case 'HLT': {
        halted = true;
        narration = 'Halt the machine.';
        break;
      }
      case 'NOP':
      default: {
        narration = 'No operation.';
        break;
      }
    }

    lastAction = {
      id: executed,
      mnemonic: instruction.mnemonic,
      detail: narration,
      readAddress,
      writeAddress,
    };

    pushStep(instruction.span, narration, halted ? { isHalted: true } : {});
    executed += 1;

    if (halted) return steps;
  }

  if (executed >= limit && pc < instructions.length) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true, error: message });
    return steps;
  }

  pushStep(null, `Done. The accumulator ended at ${a}.`, { isHalted: true });
  return steps;
}
