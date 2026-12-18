import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export interface GpuLaneView {
  lane: number;
  tid: number;
  r0: number;
  r1: number;
  exec: boolean;
}

export interface GpuMemoryView {
  address: number;
  value: number;
}

export interface GpuAction {
  id: number;
  label: string;
  detail: string;
}

export interface GpuMachineState {
  lanes: GpuLaneView[];
  pc: number;
  memory: GpuMemoryView[];
  divergenceDepth: number;
  activeInstruction: string | null;
  lastAction: GpuAction | null;
  halted: boolean;
}

type Operand = { kind: 'register'; index: number } | { kind: 'tid' } | { kind: 'immediate'; value: number };

type GpuInstruction =
  | { kind: 'mov' | 'add' | 'mul'; rd: number; source: Operand; span: TokenSpan; text: string }
  | { kind: 'store'; address: Operand; source: Operand; span: TokenSpan; text: string }
  | { kind: 'if-lt'; left: Operand; right: number; span: TokenSpan; text: string }
  | { kind: 'else' | 'endif'; span: TokenSpan; text: string };

function parseOperand(text: string): Operand | null {
  if (/^R0$/i.test(text)) return { kind: 'register', index: 0 };
  if (/^R1$/i.test(text)) return { kind: 'register', index: 1 };
  if (/^TID$/i.test(text)) return { kind: 'tid' };
  if (/^-?\d+$/.test(text)) return { kind: 'immediate', value: Number(text) };
  return null;
}

function parseProgram(code: string): {
  instructions: GpuInstruction[];
  error?: string;
  span?: TokenSpan;
} {
  const instructions: GpuInstruction[] = [];
  const control: Array<{ ifIndex: number; hasElse: boolean }> = [];
  let offset = 0;

  for (const raw of code.split('\n')) {
    const span = { from: offset, to: offset + raw.length };
    offset += raw.length + 1;
    const line = raw.split(';')[0].trim();
    if (!line) continue;
    const parts = line.split(/[,\s]+/).filter(Boolean);

    if (/^ELSE$/i.test(line)) {
      const top = control[control.length - 1];
      if (!top || top.hasElse) return { instructions, error: 'ELSE needs an open IF without an ELSE.', span };
      top.hasElse = true;
      instructions.push({ kind: 'else', span, text: line });
      continue;
    }

    if (/^ENDIF$/i.test(line)) {
      if (control.length === 0) return { instructions, error: 'ENDIF has no matching IF.', span };
      control.pop();
      instructions.push({ kind: 'endif', span, text: line });
      continue;
    }

    const mnemonic = parts[0]?.toUpperCase();
    if (mnemonic === 'MOV' || mnemonic === 'ADD' || mnemonic === 'MUL') {
      const rd = parts[1]?.match(/^R([01])$/i)?.[1];
      const source = parseOperand(parts[2] ?? '');
      if (rd === undefined || !source) {
        return { instructions, error: `${mnemonic} looks like ${mnemonic} R0, TID.`, span };
      }
      instructions.push({
        kind: mnemonic.toLowerCase() as 'mov' | 'add' | 'mul',
        rd: Number(rd),
        source,
        span,
        text: line,
      });
      continue;
    }

    const store = line.match(/^STORE\s+\[(\w+)\],\s*(\w+)$/i);
    if (store) {
      const address = parseOperand(store[1]);
      const source = parseOperand(store[2]);
      if (!address || !source) return { instructions, error: 'STORE looks like STORE [TID], R0.', span };
      instructions.push({ kind: 'store', address, source, span, text: line });
      continue;
    }

    const ifLt = line.match(/^IF_LT\s+(\w+),\s*(-?\d+)$/i);
    if (ifLt) {
      const left = parseOperand(ifLt[1]);
      if (!left) return { instructions, error: 'IF_LT looks like IF_LT R0, 4.', span };
      control.push({ ifIndex: instructions.length, hasElse: false });
      instructions.push({
        kind: 'if-lt',
        left,
        right: Number(ifLt[2]),
        span,
        text: line,
      });
      continue;
    }

    return { instructions, error: `Unknown GPU instruction "${line}".`, span };
  }

  if (control.length > 0) {
    return { instructions, error: 'An IF is missing its ENDIF.', span: { from: 0, to: code.length } };
  }

  return { instructions };
}

function emptyMachine(): GpuMachineState {
  return {
    lanes: Array.from({ length: 8 }, (_, lane) => ({
      lane,
      tid: lane,
      r0: 0,
      r1: 0,
      exec: true,
    })),
    pc: 0,
    memory: [],
    divergenceDepth: 0,
    activeInstruction: null,
    lastAction: null,
    halted: false,
  };
}

export function compileGpuTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<GpuMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const parsed = parseProgram(code);

  if (parsed.error) {
    return [
      {
        stepIndex: 0,
        activeSpan: parsed.span ?? null,
        narration: `I can't run this warp yet: ${parsed.error}`,
        output: '',
        machineState: emptyMachine(),
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  const instructions = parsed.instructions;
  const registers = Array.from({ length: 8 }, () => [0, 0]);
  const tids = Array.from({ length: 8 }, (_, lane) => lane);
  const memory = new Map<number, number>();
  let mask = Array<boolean>(8).fill(true);
  const divergence: Array<{ parent: boolean[]; thenMask: boolean[]; elseMask: boolean[] }> = [];
  let pc = 0;
  let activeInstruction: string | null = null;
  let lastAction: GpuAction | null = null;
  let halted = false;
  let executed = 0;

  const snapshot = (): GpuMachineState => ({
    lanes: registers.map((register, lane) => ({
      lane,
      tid: tids[lane],
      r0: register[0],
      r1: register[1],
      exec: mask[lane],
    })),
    pc,
    memory: Array.from(memory.entries())
      .sort((left, right) => left[0] - right[0])
      .map(([address, value]) => ({ address, value })),
    divergenceDepth: divergence.length,
    activeInstruction,
    lastAction,
    halted,
  });

  const steps: ExecutionStep<GpuMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'Eight lanes start with TID 0 to 7, R0 and R1 at 0, and the execution mask fully on.',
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
      output: '',
      machineState: snapshot(),
      ...extras,
    });
    executed += 1;
  };

  const readOperand = (operand: Operand, lane: number): number => {
    if (operand.kind === 'register') return registers[lane][operand.index];
    if (operand.kind === 'tid') return tids[lane];
    return operand.value;
  };

  while (pc < instructions.length && executed < limit) {
    const instruction = instructions[pc];
    pc += 1;
    activeInstruction = instruction.text;
    let narration = '';

    if (instruction.kind === 'if-lt') {
      const parent = [...mask];
      const thenMask = mask.map((active, lane) => active && readOperand(instruction.left, lane) < instruction.right);
      const elseMask = mask.map((active, lane) => active && !(readOperand(instruction.left, lane) < instruction.right));
      divergence.push({ parent, thenMask, elseMask });
      mask = thenMask;
      narration = `IF_LT splits the warp: ${thenMask.filter(Boolean).length} lane${thenMask.filter(Boolean).length === 1 ? '' : 's'} take the THEN path, ${elseMask.filter(Boolean).length} take ELSE.`;
    } else if (instruction.kind === 'else') {
      const top = divergence[divergence.length - 1];
      if (!top) {
        const message = 'ELSE has no active IF.';
        pushStep(instruction.span, message, { isHalted: true, error: message });
        return steps;
      }
      mask = top.elseMask;
      narration = `Flip the mask. ${mask.filter(Boolean).length} lane${mask.filter(Boolean).length === 1 ? '' : 's'} run the ELSE path.`;
    } else if (instruction.kind === 'endif') {
      const top = divergence.pop();
      if (!top) {
        const message = 'ENDIF has no active IF.';
        pushStep(instruction.span, message, { isHalted: true, error: message });
        return steps;
      }
      mask = top.parent;
      narration = `Reconverge. ${mask.filter(Boolean).length} lanes are active again.`;
    } else if (instruction.kind === 'store') {
      const activeLanes = mask.filter(Boolean).length;
      for (let lane = 0; lane < 8; lane += 1) {
        if (!mask[lane]) continue;
        const address = readOperand(instruction.address, lane);
        const value = readOperand(instruction.source, lane);
        memory.set(address, value | 0);
      }
      narration = `STORE from ${activeLanes} active lane${activeLanes === 1 ? '' : 's'}.`;
    } else if (
      instruction.kind === 'mov' ||
      instruction.kind === 'add' ||
      instruction.kind === 'mul'
    ) {
      const activeLanes = mask.filter(Boolean).length;
      for (let lane = 0; lane < 8; lane += 1) {
        if (!mask[lane]) continue;
        const value = readOperand(instruction.source, lane);
        if (instruction.kind === 'mov') registers[lane][instruction.rd] = value | 0;
        if (instruction.kind === 'add') {
          registers[lane][instruction.rd] = (registers[lane][instruction.rd] + value) | 0;
        }
        if (instruction.kind === 'mul') {
          registers[lane][instruction.rd] = (registers[lane][instruction.rd] * value) | 0;
        }
      }
      narration = `${instruction.kind.toUpperCase()} ran on ${activeLanes} active lane${activeLanes === 1 ? '' : 's'}.`;
    }

    lastAction = {
      id: executed,
      label: instruction.text,
      detail: narration,
    };
    pushStep(instruction.span, narration);
  }

  if (executed >= limit && pc < instructions.length) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true, error: message });
    return steps;
  }

  halted = true;
  activeInstruction = null;
  lastAction = {
    id: executed,
    label: 'warp complete',
    detail: `${memory.size} memory word${memory.size === 1 ? '' : 's'} written.`,
  };
  pushStep(null, lastAction.detail, { isHalted: true });
  return steps;
}
