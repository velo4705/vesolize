import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

const REGISTER_ABI = [
  'zero', 'ra', 'sp', 'gp', 'tp', 't0', 't1', 't2',
  's0', 's1', 'a0', 'a1', 'a2', 'a3', 'a4', 'a5',
  'a6', 'a7', 's2', 's3', 's4', 's5', 's6', 's7',
  's8', 's9', 's10', 's11', 't3', 't4', 't5', 't6',
];

const REGISTER_MAP = new Map<string, number>();
REGISTER_ABI.forEach((name, index) => {
  REGISTER_MAP.set(name, index);
  REGISTER_MAP.set(`x${index}`, index);
});

export interface RiscvRegisterView {
  index: number;
  abi: string;
  group: 'Constants' | 'Arguments' | 'Temporaries' | 'Stack/Return' | 'Other';
  value: number;
}

export interface RiscvMemoryView {
  address: number;
  value: number;
}

export interface RiscvAction {
  id: number;
  label: string;
  detail: string;
}

export interface RiscvMachineState {
  registers: RiscvRegisterView[];
  pc: number;
  memory: RiscvMemoryView[];
  activeStages: string[];
  lastAction: RiscvAction | null;
  halted: boolean;
}

type RiscvKind =
  | 'addi'
  | 'add'
  | 'sub'
  | 'mul'
  | 'lw'
  | 'sw'
  | 'beq'
  | 'bne'
  | 'blt'
  | 'jal'
  | 'jalr'
  | 'ret'
  | 'ecall'
  | 'nop';

interface ParsedInstruction {
  kind: RiscvKind;
  rd?: number;
  rs1?: number;
  rs2?: number;
  imm?: number;
  offset?: number;
  target?: number;
  targetLabel?: string;
  span: TokenSpan;
  text: string;
}

function groupFor(index: number): RiscvRegisterView['group'] {
  if (index === 0) return 'Constants';
  if (index >= 10 && index <= 13) return 'Arguments';
  if (index >= 5 && index <= 7) return 'Temporaries';
  if (index === 1 || index === 2) return 'Stack/Return';
  return 'Other';
}

function registerViews(registers: number[]): RiscvRegisterView[] {
  return registers.map((value, index) => ({
    index,
    abi: REGISTER_ABI[index],
    group: groupFor(index),
    value,
  }));
}

function parseRegister(text: string, span: TokenSpan): number {
  const register = REGISTER_MAP.get(text.toLowerCase());
  if (register === undefined) {
    throw new Error(`Unknown register ${text}.`);
  }
  void span;
  return register;
}

function parseImmediate(text: string): number | null {
  if (/^-?\d+$/.test(text)) return Number(text);
  if (/^-?0x[0-9a-f]+$/i.test(text)) {
    const negative = text.startsWith('-');
    const value = Number.parseInt(negative ? text.slice(3) : text.slice(2), 16);
    return negative ? -value : value;
  }
  return null;
}

function spanOfLine(offsets: number[], lineIndex: number, start: number, end: number): TokenSpan {
  return { from: offsets[lineIndex] + start, to: offsets[lineIndex] + end };
}

function parseAssembly(source: string): {
  instructions: ParsedInstruction[];
  error?: string;
  span?: TokenSpan;
} {
  const lines = source.split('\n');
  const offsets: number[] = [];
  let offset = 0;
  for (const line of lines) {
    offsets.push(offset);
    offset += line.length + 1;
  }

  const instructions: ParsedInstruction[] = [];
  const labels = new Map<string, number>();

  for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
    const raw = lines[lineIndex];
    const commentIndex = raw.search(/[#;]/);
    const content = commentIndex >= 0 ? raw.slice(0, commentIndex) : raw;
    if (!content.trim()) continue;

    let working = content;
    let consumed = 0;
    const labelMatch = working.match(/^\s*([A-Za-z_]\w*):/);
    if (labelMatch) {
      const label = labelMatch[1];
      if (labels.has(label)) {
        return {
          instructions,
          error: `Label ${label} is defined twice.`,
          span: spanOfLine(offsets, lineIndex, labelMatch.index ?? 0, (labelMatch.index ?? 0) + label.length),
        };
      }
      labels.set(label, instructions.length);
      consumed = labelMatch[0].length;
      working = working.slice(consumed);
    }

    if (!working.trim()) continue;
    const startInWorking = working.search(/\S/);
    const instructionStart = consumed + startInWorking;
    const instructionText = content.slice(instructionStart).trimEnd();
    const span = spanOfLine(offsets, lineIndex, instructionStart, instructionStart + instructionText.length);
    const parts = instructionText.split(/[\s,]+/).filter(Boolean);
    const mnemonic = parts[0]?.toLowerCase();
    const operands = parts.slice(1);

    const need = (count: number) => {
      if (operands.length !== count) throw new Error(`${mnemonic} needs ${count} operand${count === 1 ? '' : 's'}.`);
    };

    try {
      if (mnemonic === 'addi') {
        need(3);
        const imm = parseImmediate(operands[2]);
        if (imm === null) throw new Error(`Bad immediate ${operands[2]}.`);
        instructions.push({
          kind: 'addi',
          rd: parseRegister(operands[0], span),
          rs1: parseRegister(operands[1], span),
          imm,
          span,
          text: instructionText,
        });
      } else if (mnemonic === 'add' || mnemonic === 'sub' || mnemonic === 'mul') {
        need(3);
        instructions.push({
          kind: mnemonic as 'add' | 'sub' | 'mul',
          rd: parseRegister(operands[0], span),
          rs1: parseRegister(operands[1], span),
          rs2: parseRegister(operands[2], span),
          span,
          text: instructionText,
        });
      } else if (mnemonic === 'lw' || mnemonic === 'sw') {
        need(2);
        const memory = operands[1].match(/^(-?(?:0x[0-9a-f]+|\d+))\((\w+)\)$/i);
        if (!memory) throw new Error('Memory operands look like 0(sp) or 0x10(sp).');
        const offsetValue = parseImmediate(memory[1]);
        if (offsetValue === null) throw new Error(`Bad offset ${memory[1]}.`);
        instructions.push({
          kind: mnemonic,
          rd: mnemonic === 'lw' ? parseRegister(operands[0], span) : undefined,
          rs2: mnemonic === 'sw' ? parseRegister(operands[0], span) : undefined,
          rs1: parseRegister(memory[2], span),
          offset: offsetValue,
          span,
          text: instructionText,
        });
      } else if (mnemonic === 'beq' || mnemonic === 'bne' || mnemonic === 'blt') {
        need(3);
        instructions.push({
          kind: mnemonic,
          rs1: parseRegister(operands[0], span),
          rs2: parseRegister(operands[1], span),
          targetLabel: operands[2],
          span,
          text: instructionText,
        });
      } else if (mnemonic === 'jal') {
        if (operands.length === 1) {
          instructions.push({
            kind: 'jal',
            rd: 1,
            targetLabel: operands[0],
            span,
            text: instructionText,
          });
        } else {
          need(2);
          instructions.push({
            kind: 'jal',
            rd: parseRegister(operands[0], span),
            targetLabel: operands[1],
            span,
            text: instructionText,
          });
        }
      } else if (mnemonic === 'jalr') {
        need(2);
        const memory = operands[1].match(/^(-?(?:0x[0-9a-f]+|\d+))\((\w+)\)$/i);
        if (!memory) throw new Error('jalr operands look like ra, 0(t0).');
        const offsetValue = parseImmediate(memory[1]);
        if (offsetValue === null) throw new Error(`Bad offset ${memory[1]}.`);
        instructions.push({
          kind: 'jalr',
          rd: parseRegister(operands[0], span),
          rs1: parseRegister(memory[2], span),
          offset: offsetValue,
          span,
          text: instructionText,
        });
      } else if (mnemonic === 'ret') {
        need(0);
        instructions.push({ kind: 'ret', span, text: instructionText });
      } else if (mnemonic === 'ecall') {
        need(0);
        instructions.push({ kind: 'ecall', span, text: instructionText });
      } else if (mnemonic === 'nop') {
        need(0);
        instructions.push({ kind: 'nop', span, text: instructionText });
      } else {
        throw new Error(`Unknown instruction ${parts[0]}.`);
      }
    } catch (error) {
      return {
        instructions,
        error: error instanceof Error ? error.message : 'Could not parse instruction.',
        span,
      };
    }
  }

  for (const instruction of instructions) {
    if (!instruction.targetLabel) continue;
    const target = labels.get(instruction.targetLabel);
    if (target === undefined) {
      return {
        instructions,
        error: `Label ${instruction.targetLabel} is not defined.`,
        span: instruction.span,
      };
    }
    instruction.target = target;
    delete instruction.targetLabel;
  }

  for (const instruction of instructions) {
    if (
      (instruction.kind === 'beq' ||
        instruction.kind === 'bne' ||
        instruction.kind === 'blt' ||
        instruction.kind === 'jal') &&
      (instruction.target === undefined || instruction.target < 0 || instruction.target > instructions.length)
    ) {
      return {
        instructions,
        error: 'Jump target is outside the program.',
        span: instruction.span,
      };
    }
  }

  return { instructions };
}

function stagesFor(kind: RiscvKind): string[] {
  if (kind === 'lw') return ['IF', 'ID', 'EX', 'MEM', 'WB'];
  if (kind === 'sw') return ['IF', 'ID', 'EX', 'MEM'];
  if (kind === 'beq' || kind === 'bne' || kind === 'blt' || kind === 'jal' || kind === 'jalr' || kind === 'ret') {
    return ['IF', 'ID', 'EX'];
  }
  if (kind === 'ecall' || kind === 'nop') return ['IF', 'ID', 'EX'];
  return ['IF', 'ID', 'EX', 'WB'];
}

function emptyMachine(): RiscvMachineState {
  const registers = Array<number>(32).fill(0);
  registers[2] = 0x100;
  return {
    registers: registerViews(registers),
    pc: 0,
    memory: [],
    activeStages: [],
    lastAction: null,
    halted: false,
  };
}

function signed(value: number): string {
  return `${value | 0}`;
}

function unsignedHex(value: number): string {
  return `0x${(value >>> 0).toString(16).toUpperCase().padStart(8, '0')}`;
}

export function compileRiscvTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<RiscvMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const parsed = parseAssembly(code);

  if (parsed.error) {
    return [
      {
        stepIndex: 0,
        activeSpan: parsed.span ?? null,
        narration: `I can't assemble this yet: ${parsed.error}`,
        output: '',
        machineState: emptyMachine(),
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  const instructions = parsed.instructions;
  const registers = Array<number>(32).fill(0);
  registers[2] = 0x100;
  const memory = new Map<number, number>();
  let pc = 0;
  let output = '';
  let lastAction: RiscvAction | null = null;
  let activeStages: string[] = [];
  let halted = false;
  let executed = 0;

  const snapshot = (): RiscvMachineState => ({
    registers: registerViews([...registers]),
    pc,
    memory: Array.from(memory.entries())
      .sort((left, right) => left[0] - right[0])
      .map(([address, value]) => ({ address, value })),
    activeStages: [...activeStages],
    lastAction,
    halted,
  });

  const steps: ExecutionStep<RiscvMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'The RV32I core starts with the stack pointer at 0x100 and every other register at 0. x0 will stay 0 forever.',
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

  const setRegister = (index: number, value: number): number => {
    if (index === 0) return 0;
    registers[index] = value | 0;
    return registers[index];
  };

  while (pc >= 0 && pc < instructions.length && executed < limit) {
    const instruction = instructions[pc];
    pc += 1;
    activeStages = stagesFor(instruction.kind);
    let narration = '';
    let error: string | undefined;

    const checkMemoryAddress = (address: number): string | undefined => {
      if (address < 0 || address > 0xffff) return `Memory address ${address} is outside 0 to 65535.`;
      if (address % 4 !== 0) return `Memory address ${address} is not word-aligned.`;
      return undefined;
    };

    try {
      if (instruction.kind === 'addi') {
        const sourceValue = registers[instruction.rs1 as number];
        const value = (sourceValue + (instruction.imm ?? 0)) | 0;
        const stored = setRegister(instruction.rd as number, value);
        narration = `addi: ${REGISTER_ABI[instruction.rd as number]} = ${signed(sourceValue)} + ${instruction.imm} = ${signed(stored)}.`;
      } else if (instruction.kind === 'add' || instruction.kind === 'sub' || instruction.kind === 'mul') {
        const left = registers[instruction.rs1 as number];
        const right = registers[instruction.rs2 as number];
        const value =
          instruction.kind === 'add' ? left + right : instruction.kind === 'sub' ? left - right : left * right;
        const stored = setRegister(instruction.rd as number, value);
        narration = `${instruction.kind}: ${REGISTER_ABI[instruction.rd as number]} = ${signed(stored)}.`;
      } else if (instruction.kind === 'lw' || instruction.kind === 'sw') {
        const address = (registers[instruction.rs1 as number] + (instruction.offset ?? 0)) | 0;
        error = checkMemoryAddress(address);
        if (!error) {
          if (instruction.kind === 'lw') {
            const value = memory.get(address) ?? 0;
            setRegister(instruction.rd as number, value);
            narration = `lw: ${REGISTER_ABI[instruction.rd as number]} = mem[0x${address.toString(16)}] = ${signed(value)}.`;
          } else {
            memory.set(address, registers[instruction.rs2 as number]);
            narration = `sw: mem[0x${address.toString(16)}] = ${signed(registers[instruction.rs2 as number])}.`;
          }
        }
      } else if (instruction.kind === 'beq' || instruction.kind === 'bne' || instruction.kind === 'blt') {
        const left = registers[instruction.rs1 as number];
        const right = registers[instruction.rs2 as number];
        const taken =
          instruction.kind === 'beq' ? left === right : instruction.kind === 'bne' ? left !== right : left < right;
        if (taken) pc = instruction.target ?? pc;
        narration = `${instruction.kind}: ${signed(left)} and ${signed(right)} ${taken ? 'branch' : 'do not branch'}.`;
      } else if (instruction.kind === 'jal') {
        const returnAddress = pc;
        setRegister(instruction.rd as number, returnAddress);
        pc = instruction.target ?? pc;
        narration = `jal: ${REGISTER_ABI[instruction.rd as number]} = ${returnAddress}, jump to instruction ${pc}.`;
      } else if (instruction.kind === 'jalr') {
        const target = registers[instruction.rs1 as number] + (instruction.offset ?? 0);
        const returnAddress = pc;
        setRegister(instruction.rd as number, returnAddress);
        if (target < 0 || target > instructions.length) {
          error = `jalr target ${target} is outside the program.`;
        } else {
          pc = target;
          narration = `jalr: ${REGISTER_ABI[instruction.rd as number]} = ${returnAddress}, jump to instruction ${pc}.`;
        }
      } else if (instruction.kind === 'ret') {
        pc = registers[1];
        narration = `ret: jump to ra = instruction ${pc}.`;
      } else if (instruction.kind === 'ecall') {
        const value = registers[10];
        const mode = registers[11];
        const syscall = registers[17];
        const printChar = mode === 1 || syscall === 11;
        output += printChar ? String.fromCharCode(value & 255) : `${value | 0}`;
        narration = `ecall: print ${printChar ? `character code ${value & 255}` : `integer ${value | 0}`}.`;
      } else {
        narration = 'nop: no operation.';
      }
    } catch (caught) {
      error = caught instanceof Error ? caught.message : 'Instruction failed.';
    }

    if (error) {
      narration = error;
    }

    lastAction = {
      id: executed,
      label: instruction.text,
      detail: narration,
    };
    pushStep(instruction.span, narration, error ? { isHalted: true, error } : {});
    executed += 1;
    if (error) return steps;
  }

  if (executed >= limit && pc < instructions.length) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true, error: message });
    return steps;
  }

  halted = true;
  activeStages = [];
  pushStep(null, `Program finished. ${unsignedHex(registers[10])} is in a0.`, { isHalted: true });
  return steps;
}
