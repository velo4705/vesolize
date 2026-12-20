import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export interface Chip8Action {
  id: number;
  label: string;
  detail: string;
}

export interface Chip8MachineState {
  pixels: number[];
  registers: number[];
  i: number;
  pc: number;
  pcAddress: number;
  opcode: string;
  drawn: number[];
  erased: number[];
  lastAction: Chip8Action | null;
  halted: boolean;
}

interface Chip8Instruction {
  opcode: number;
  text: string;
  span: TokenSpan;
}

const DISPLAY_WIDTH = 64;
const DISPLAY_HEIGHT = 32;
const PROGRAM_START = 0x200;

function parseProgram(code: string): {
  instructions: Chip8Instruction[];
  memory?: Map<number, number>;
  error?: string;
  span?: TokenSpan;
} {
  const instructions: Chip8Instruction[] = [];
  const memory = new Map<number, number>();
  let offset = 0;

  for (const raw of code.split('\n')) {
    const line = raw.split(';')[0].trimEnd();
    const lineStart = offset;
    offset += raw.length + 1;
    if (!line.trim()) continue;

    const directive = line.match(/^\s*@(?:0x)?([0-9a-f]+)\s*:\s*(.+)$/i);
    if (directive) {
      let address = Number.parseInt(directive[1], 16);
      const bytes = directive[2].trim().split(/\s+/);
      for (const byte of bytes) {
        if (!/^[0-9a-f]{2}$/i.test(byte)) {
          return {
            instructions,
            memory,
            error: `Sprite byte "${byte}" must be two hex digits.`,
            span: { from: lineStart, to: lineStart + raw.length },
          };
        }
        memory.set(address, Number.parseInt(byte, 16));
        address += 1;
      }
      continue;
    }

    const tokenPattern = /\S+/g;
    let match: RegExpExecArray | null;
    while ((match = tokenPattern.exec(line)) !== null) {
      const text = match[0];
      if (!/^[0-9a-f]{4}$/i.test(text)) {
        return {
          instructions,
          memory,
          error: `Opcode "${text}" must be four hex digits.`,
          span: {
            from: lineStart + match.index,
            to: lineStart + match.index + text.length,
          },
        };
      }
      instructions.push({
        opcode: Number.parseInt(text, 16),
        text: text.toUpperCase(),
        span: {
          from: lineStart + match.index,
          to: lineStart + match.index + text.length,
        },
      });
    }
  }

  return { instructions, memory };
}

function emptyState(): Chip8MachineState {
  return {
    pixels: [],
    registers: Array<number>(16).fill(0),
    i: 0,
    pc: 0,
    pcAddress: PROGRAM_START,
    opcode: '----',
    drawn: [],
    erased: [],
    lastAction: null,
    halted: false,
  };
}

export function compileChip8Trace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<Chip8MachineState>[] {
  const limit = Math.max(1, maxSteps);
  const parsed = parseProgram(code);

  if (parsed.error || !parsed.memory) {
    return [
      {
        stepIndex: 0,
        activeSpan: parsed.span ?? null,
        narration: `I can't load this ROM yet: ${parsed.error ?? 'unknown error'}`,
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  const instructions = parsed.instructions;
  const memory = parsed.memory;
  const pixels = new Set<number>();
  const registers = Array<number>(16).fill(0);
  let i = 0;
  let pc = 0;
  let opcode = '----';
  let drawn: number[] = [];
  let erased: number[] = [];
  let lastAction: Chip8Action | null = null;
  let halted = false;
  let executed = 0;
  let pixelsView: number[] = [];
  let pixelsDirty = true;

  const snapshot = (): Chip8MachineState => {
    if (pixelsDirty) {
      pixelsView = Array.from(pixels).sort((left, right) => left - right);
      pixelsDirty = false;
    }
    return {
      pixels: pixelsView,
      registers: [...registers],
      i,
      pc,
      pcAddress: (PROGRAM_START + pc * 2) & 0xffff,
      opcode,
      drawn: [...drawn],
      erased: [...erased],
      lastAction,
      halted,
    };
  };

  const steps: ExecutionStep<Chip8MachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'The CHIP-8 framebuffer starts blank. Opcodes are 16-bit hex words, and sprite bytes live at the addresses named by @ directives.',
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

  const targetIndex = (address: number): number | null => {
    if (address === PROGRAM_START + instructions.length * 2) return instructions.length;
    if (address < PROGRAM_START || (address - PROGRAM_START) % 2 !== 0) return null;
    const index = (address - PROGRAM_START) / 2;
    return index >= 0 && index <= instructions.length ? index : null;
  };

  while (pc < instructions.length && executed < limit) {
    const instruction = instructions[pc];
    pc += 1;
    opcode = instruction.text;
    drawn = [];
    erased = [];
    const nnn = instruction.opcode & 0x0fff;
    const nn = instruction.opcode & 0x00ff;
    const n = instruction.opcode & 0x000f;
    const x = (instruction.opcode >> 8) & 0xf;
    const y = (instruction.opcode >> 4) & 0xf;
    let narration = '';
    let error: string | undefined;

    if (instruction.opcode === 0x00e0) {
      pixels.clear();
      pixelsDirty = true;
      narration = 'CLS clears the display.';
    } else if (instruction.opcode === 0x00fd) {
      halted = true;
      narration = 'HALT stops the fantasy console.';
    } else if ((instruction.opcode & 0xf000) === 0x1000) {
      const target = targetIndex(nnn);
      if (target === null) {
        error = `Jump target ${nnn.toString(16).toUpperCase()} is outside the ROM.`;
        narration = error;
      } else {
        pc = target;
        narration = `JMP to 0x${nnn.toString(16).toUpperCase().padStart(3, '0')}.`;
      }
    } else if ((instruction.opcode & 0xf000) === 0x3000) {
      if (registers[x] === nn) {
        pc += 1;
        narration = `SE V${x.toString(16).toUpperCase()}, ${nn}: equal, so skip the next opcode.`;
      } else {
        narration = `SE V${x.toString(16).toUpperCase()}, ${nn}: not equal, continue.`;
      }
    } else if ((instruction.opcode & 0xf000) === 0x4000) {
      if (registers[x] !== nn) {
        pc += 1;
        narration = `SNE V${x.toString(16).toUpperCase()}, ${nn}: not equal, so skip the next opcode.`;
      } else {
        narration = `SNE V${x.toString(16).toUpperCase()}, ${nn}: equal, continue.`;
      }
    } else if ((instruction.opcode & 0xf000) === 0x6000) {
      registers[x] = nn;
      narration = `V${x.toString(16).toUpperCase()} = ${nn}.`;
    } else if ((instruction.opcode & 0xf000) === 0x7000) {
      registers[x] = (registers[x] + nn) & 0xff;
      narration = `V${x.toString(16).toUpperCase()} += ${nn}, now ${registers[x]}.`;
    } else if ((instruction.opcode & 0xf000) === 0x8000) {
      if (n === 0x0) {
        registers[x] = registers[y];
        narration = `V${x.toString(16).toUpperCase()} = V${y.toString(16).toUpperCase()} = ${registers[x]}.`;
      } else if (n === 0x4) {
        const sum = registers[x] + registers[y];
        registers[x] = sum & 0xff;
        registers[0xf] = sum > 0xff ? 1 : 0;
        narration = `V${x.toString(16).toUpperCase()} += V${y.toString(16).toUpperCase()}, carry ${registers[0xf]}.`;
      } else if (n === 0x5) {
        const borrow = registers[x] >= registers[y] ? 1 : 0;
        registers[x] = (registers[x] - registers[y]) & 0xff;
        registers[0xf] = borrow;
        narration = `V${x.toString(16).toUpperCase()} -= V${y.toString(16).toUpperCase()}, no-borrow flag ${borrow}.`;
      } else {
        error = `Unsupported ALU opcode ${instruction.text}.`;
        narration = error;
      }
    } else if ((instruction.opcode & 0xf000) === 0xa000) {
      i = nnn;
      narration = `I = 0x${nnn.toString(16).toUpperCase().padStart(3, '0')}.`;
    } else if ((instruction.opcode & 0xf000) === 0xd000) {
      const startX = registers[x] % DISPLAY_WIDTH;
      const startY = registers[y] % DISPLAY_HEIGHT;
      const drawnSet = new Set<number>();
      const erasedSet = new Set<number>();

      for (let row = 0; row < n; row += 1) {
        const byte = memory.get(i + row) ?? 0;
        for (let bit = 0; bit < 8; bit += 1) {
          if ((byte & (0x80 >> bit)) === 0) continue;
          const px = (startX + bit) % DISPLAY_WIDTH;
          const py = (startY + row) % DISPLAY_HEIGHT;
          const index = py * DISPLAY_WIDTH + px;
          if (pixels.has(index)) {
            pixels.delete(index);
            erasedSet.add(index);
          } else {
            pixels.add(index);
            drawnSet.add(index);
          }
        }
      }

      drawn = Array.from(drawnSet).sort((left, right) => left - right);
      erased = Array.from(erasedSet).sort((left, right) => left - right);
      pixelsDirty = true;
      registers[0xf] = erased.length > 0 ? 1 : 0;
      narration = `DRW ${n} row${n === 1 ? '' : 's'} at (${startX}, ${startY}): ${drawn.length} drawn, ${erased.length} erased, VF=${registers[0xf]}.`;
    } else {
      error = `Unsupported opcode ${instruction.text}.`;
      narration = error;
    }

    lastAction = {
      id: executed,
      label: instruction.text,
      detail: error ?? narration,
    };
    pushStep(instruction.span, narration, error ? { isHalted: true, error } : halted ? { isHalted: true } : {});
    if (error || halted) return steps;
  }

  if (executed >= limit) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true, error: message });
    return steps;
  }

  halted = true;
  pushStep(null, 'The ROM ran off the end of its opcodes.', { isHalted: true });
  return steps;
}
