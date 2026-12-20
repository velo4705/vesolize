import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export interface HexCellView {
  q: number;
  r: number;
  char: string;
}

export interface HexAction {
  id: number;
  label: string;
  detail: string;
}

export interface HexagonyMachineState {
  radius: number;
  grid: HexCellView[];
  ip: { q: number; r: number };
  direction: number;
  memory: number[];
  memoryPointer: number;
  memoryDirection: number;
  lastAction: HexAction | null;
  halted: boolean;
}

const DIRS = [
  { dq: 1, dr: 0 },
  { dq: 0, dr: 1 },
  { dq: -1, dr: 1 },
  { dq: -1, dr: 0 },
  { dq: 0, dr: -1 },
  { dq: 1, dr: -1 },
];

const DIR_NAMES = ['E', 'SE', 'SW', 'W', 'NW', 'NE'];

function inHex(q: number, r: number, radius: number): boolean {
  return Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)) <= radius;
}

function cellKey(q: number, r: number): string {
  return `${q},${r}`;
}

function hexCells(radius: number): Array<{ q: number; r: number }> {
  const cells: Array<{ q: number; r: number }> = [];
  for (let r = -radius; r <= radius; r += 1) {
    const qStart = Math.max(-radius, -radius - r);
    const qEnd = Math.min(radius, radius - r);
    for (let q = qStart; q <= qEnd; q += 1) cells.push({ q, r });
  }
  return cells;
}

function reflectDirection(direction: number, mirror: string): number {
  const { dq, dr } = DIRS[direction];
  const x = dq + dr / 2;
  const y = (dr * Math.sqrt(3)) / 2;
  let rx = x;
  let ry = y;
  if (mirror === '/') {
    rx = -y;
    ry = -x;
  } else if (mirror === '\\') {
    rx = y;
    ry = x;
  } else if (mirror === '_') {
    ry = -y;
  } else {
    rx = -x;
  }
  const r = ry / (Math.sqrt(3) / 2);
  const q = rx - r / 2;
  let best = 0;
  let bestDot = -Infinity;
  DIRS.forEach((dir, index) => {
    const dot = q * dir.dq + r * dir.dr;
    if (dot > bestDot) {
      bestDot = dot;
      best = index;
    }
  });
  return best;
}

function parseGrid(code: string): {
  radius: number;
  cells: Map<string, { char: string; sourceIndex: number | null }>;
  error?: string;
  span?: TokenSpan;
} {
  const filtered: Array<{ char: string; index: number }> = [];
  for (let index = 0; index < code.length; index += 1) {
    if (!/\s/.test(code[index])) filtered.push({ char: code[index], index });
  }

  let radius = 0;
  while (3 * radius * (radius + 1) + 1 < filtered.length) radius += 1;
  const coords = hexCells(radius);
  if (filtered.length > coords.length) {
    return {
      radius,
      cells: new Map(),
      error: 'The source does not fit in the hexagon.',
      span: { from: 0, to: code.length },
    };
  }

  const cells = new Map<string, { char: string; sourceIndex: number | null }>();
  coords.forEach(({ q, r }, index) => {
    const item = filtered[index];
    cells.set(cellKey(q, r), {
      char: item?.char ?? '.',
      sourceIndex: item?.index ?? null,
    });
  });

  return { radius, cells };
}

function emptyState(): HexagonyMachineState {
  return {
    radius: 0,
    grid: [],
    ip: { q: 0, r: 0 },
    direction: 0,
    memory: Array<number>(6).fill(0),
    memoryPointer: 0,
    memoryDirection: 1,
    lastAction: null,
    halted: false,
  };
}

export function compileHexagonyTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<HexagonyMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const parsed = parseGrid(code);

  if (parsed.error) {
    return [
      {
        stepIndex: 0,
        activeSpan: parsed.span ?? null,
        narration: `I can't fold this hexagon yet: ${parsed.error}`,
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  const { radius, cells } = parsed;
  let ip = { q: 0, r: 0 };
  let direction = 0;
  const memory = Array<number>(6).fill(0);
  let memoryPointer = 0;
  let memoryDirection = 1;
  let output = '';
  let lastAction: HexAction | null = null;
  let halted = false;
  let executed = 0;

  const staticGrid = hexCells(radius).map(({ q, r }) => ({
    q,
    r,
    char: cells.get(cellKey(q, r))?.char ?? '.',
  }));

  const snapshot = (): HexagonyMachineState => ({
    radius,
    grid: staticGrid,
    ip: { ...ip },
    direction,
    memory: [...memory],
    memoryPointer,
    memoryDirection,
    lastAction,
    halted,
  });

  const steps: ExecutionStep<HexagonyMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration: `Source folded into a radius ${radius} hexagon. The instruction pointer starts at the center facing E.`,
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
    executed += 1;
  };

  while (!halted && executed < limit) {
    const cell = cells.get(cellKey(ip.q, ip.r));
    if (!cell) {
      halted = true;
      pushStep(null, 'The instruction pointer left the hexagon.', { isHalted: true });
      break;
    }

    const char = cell.char;
    const span: TokenSpan | null =
      cell.sourceIndex === null ? null : { from: cell.sourceIndex, to: cell.sourceIndex + 1 };
    const nextMemory = (memoryPointer + memoryDirection + 6) % 6;
    let narration = '';

    if (/[0-9]/.test(char)) {
      memory[memoryPointer] = Number(char);
      narration = `Set memory[${memoryPointer}] to ${char}.`;
    } else if (char === '+') {
      memory[memoryPointer] += memory[nextMemory];
      narration = `memory[${memoryPointer}] += memory[${nextMemory}] = ${memory[memoryPointer]}.`;
    } else if (char === '-') {
      memory[memoryPointer] -= memory[nextMemory];
      narration = `memory[${memoryPointer}] -= memory[${nextMemory}] = ${memory[memoryPointer]}.`;
    } else if (char === '*') {
      memory[memoryPointer] *= memory[nextMemory];
      narration = `memory[${memoryPointer}] *= memory[${nextMemory}] = ${memory[memoryPointer]}.`;
    } else if (char === ':') {
      const divisor = memory[nextMemory];
      memory[memoryPointer] = divisor === 0 ? 0 : Math.trunc(memory[memoryPointer] / divisor);
      narration = `memory[${memoryPointer}] /= memory[${nextMemory}] = ${memory[memoryPointer]}.`;
    } else if (char === '{') {
      memoryPointer = (memoryPointer + 5) % 6;
      narration = `Memory pointer turns to ${memoryPointer}.`;
    } else if (char === '}') {
      memoryPointer = (memoryPointer + 1) % 6;
      narration = `Memory pointer turns to ${memoryPointer}.`;
    } else if (char === '"') {
      memoryDirection *= -1;
      narration = `Memory pointer direction reverses to ${memoryDirection > 0 ? 'clockwise' : 'counterclockwise'}.`;
    } else if (char === '!') {
      output += `${memory[memoryPointer]} `;
      narration = `Print integer ${memory[memoryPointer]}.`;
    } else if (char === ';') {
      output += String.fromCharCode(memory[memoryPointer] & 255);
      narration = `Print character code ${memory[memoryPointer] & 255}.`;
    } else if (char === '@') {
      halted = true;
      narration = 'Halt.';
    } else if (char === '>') {
      const value = memory[memoryPointer];
      direction = value > 0 ? (direction + 1) % 6 : value < 0 ? (direction + 5) % 6 : (direction + 3) % 6;
      narration = `${value > 0 ? 'Positive' : value < 0 ? 'Negative' : 'Zero'}, turn to ${DIR_NAMES[direction]}.`;
    } else if (char === '<') {
      const value = memory[memoryPointer];
      direction = value > 0 ? (direction + 5) % 6 : value < 0 ? (direction + 1) % 6 : (direction + 3) % 6;
      narration = `${value > 0 ? 'Positive' : value < 0 ? 'Negative' : 'Zero'}, turn to ${DIR_NAMES[direction]}.`;
    } else if (char === '/' || char === '\\' || char === '_' || char === '|') {
      direction = reflectDirection(direction, char);
      narration = `Mirror ${char} reflects the pointer to ${DIR_NAMES[direction]}.`;
    } else {
      narration = `${JSON.stringify(char)} is a no-op.`;
    }

    lastAction = { id: executed, label: char, detail: narration };

    if (!halted) {
      const { dq, dr } = DIRS[direction];
      const next = { q: ip.q + dq, r: ip.r + dr };
      if (!inHex(next.q, next.r, radius)) {
        halted = true;
        narration += ' The pointer would leave the hexagon.';
      } else {
        ip = next;
      }
    }

    pushStep(span, narration, halted ? { isHalted: true } : {});
    if (halted) return steps;
  }

  if (!halted && executed >= limit) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true, error: message });
  }

  return steps;
}
