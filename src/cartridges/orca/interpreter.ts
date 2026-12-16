import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export interface OrcaCell {
  x: number;
  y: number;
  char: string;
}

export interface OrcaAction {
  id: number;
  label: string;
  detail: string;
}

export interface OrcaMachineState {
  grid: string[];
  width: number;
  height: number;
  frame: number;
  active: OrcaCell[];
  bangs: OrcaCell[];
  lastAction: OrcaAction | null;
  halted: boolean;
}

const MOVES: Record<string, [number, number]> = {
  E: [1, 0],
  W: [-1, 0],
  N: [0, -1],
  S: [0, 1],
};

const FRAME_LIMIT = 32;

function isEmpty(char: string): boolean {
  return char === ' ' || char === '.' || char === '';
}

function readCell(grid: string[], width: number, height: number, x: number, y: number): string {
  if (x < 0 || y < 0 || x >= width || y >= height) return ' ';
  return grid[y][x] ?? ' ';
}

function writeCell(grid: string[], width: number, height: number, x: number, y: number, char: string) {
  if (x < 0 || y < 0 || x >= width || y >= height) return;
  const row = grid[y];
  grid[y] = `${row.slice(0, x)}${char}${row.slice(x + 1)}`;
}

function base36Value(char: string): number {
  if (!char || char === ' ') return 0;
  const value = Number.parseInt(char, 36);
  return Number.isNaN(value) ? 0 : value;
}

function parseGrid(code: string): { grid: string[]; width: number; height: number } {
  const lines = code.split('\n').map((line) => line.replaceAll('.', ' ').replace(/\s+$/, ''));
  const height = Math.max(1, lines.length);
  const width = Math.max(1, ...lines.map((line) => line.length));
  const grid = Array.from({ length: height }, (_, y) =>
    (lines[y] ?? '').padEnd(width, ' '),
  );
  return { grid, width, height };
}

function emptyState(): OrcaMachineState {
  return {
    grid: [],
    width: 0,
    height: 0,
    frame: 0,
    active: [],
    bangs: [],
    lastAction: null,
    halted: false,
  };
}

export function compileOrcaTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<OrcaMachineState>[] {
  if (!code.trim()) {
    return [
      {
        stepIndex: 0,
        activeSpan: null,
        narration: 'The ORCA grid is empty. Draw a few operators first.',
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: 'The grid is empty.',
      },
    ];
  }

  const limit = Math.min(Math.max(1, maxSteps), FRAME_LIMIT);
  const { grid: initialGrid, width, height } = parseGrid(code);
  const lineStarts: number[] = [];
  let offset = 0;
  for (const line of code.split('\n')) {
    lineStarts.push(offset);
    offset += line.length + 1;
  }

  const cellSpan = (x: number, y: number): TokenSpan | null => {
    const line = code.split('\n')[y];
    if (!line || x >= line.length) return null;
    return { from: lineStarts[y] + x, to: lineStarts[y] + x + 1 };
  };

  let grid = [...initialGrid];
  let frame = 0;
  let active: OrcaCell[] = [];
  let bangs: OrcaCell[] = [];
  let lastAction: OrcaAction | null = null;
  let halted = false;
  let output = '';
  let executed = 0;

  const snapshot = (): OrcaMachineState => ({
    grid: [...grid],
    width,
    height,
    frame,
    active: active.map((cell) => ({ ...cell })),
    bangs: bangs.map((cell) => ({ ...cell })),
    lastAction,
    halted,
  });

  const steps: ExecutionStep<OrcaMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'ORCA evaluates the grid as a live circuit. Each frame scans cells and lets operators read and write their neighbours.',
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

  while (!halted && frame < limit) {
    active = [];

    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        if (grid[y][x] === '*') writeCell(grid, width, height, x, y, ' ');
      }
    }

    const movers: Array<{ x: number; y: number; char: string; tx: number; ty: number }> = [];
    const sourceKeys = new Set<string>();
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const char = grid[y][x];
        if (!MOVES[char]) continue;
        sourceKeys.add(`${x},${y}`);
        const [dx, dy] = MOVES[char];
        movers.push({ x, y, char, tx: x + dx, ty: y + dy });
      }
    }

    const targetKeys = new Set<string>();
    for (const mover of movers) {
      if (
        mover.tx < 0 ||
        mover.ty < 0 ||
        mover.tx >= width ||
        mover.ty >= height ||
        !isEmpty(readCell(grid, width, height, mover.tx, mover.ty)) ||
        sourceKeys.has(`${mover.tx},${mover.ty}`) ||
        targetKeys.has(`${mover.tx},${mover.ty}`)
      ) {
        continue;
      }
      writeCell(grid, width, height, mover.x, mover.y, ' ');
      writeCell(grid, width, height, mover.tx, mover.ty, mover.char);
      targetKeys.add(`${mover.tx},${mover.ty}`);
      active.push({ x: mover.tx, y: mover.ty, char: mover.char });
    }

    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const char = grid[y][x];
        if (char === 'D') {
          if (frame % 2 === 0) writeCell(grid, width, height, x + 1, y, '*');
          active.push({ x, y, char });
        } else if (char === 'G') {
          if (frame % 3 === 0) writeCell(grid, width, height, x + 1, y, '*');
          active.push({ x, y, char });
        } else if (char === 'C') {
          writeCell(grid, width, height, x + 1, y, String(frame % 10));
          active.push({ x, y, char });
        } else if (char === '+') {
          const west = base36Value(readCell(grid, width, height, x - 1, y));
          const north = base36Value(readCell(grid, width, height, x, y - 1));
          writeCell(grid, width, height, x, y + 1, (west + north).toString(36).toUpperCase().slice(-1));
          active.push({ x, y, char });
        } else if (char === ';') {
          const west = readCell(grid, width, height, x - 1, y);
          if (!isEmpty(west)) output += west;
          active.push({ x, y, char });
        }
      }
    }

    bangs = [];
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        if (grid[y][x] === '*') bangs.push({ x, y, char: '*' });
      }
    }

    frame += 1;
    const activeSummary = active
      .map((cell) => `${cell.char}(${cell.x},${cell.y})`)
      .join(' ');
    lastAction = {
      id: executed,
      label: `frame ${frame}`,
      detail: activeSummary
        ? `Active: ${activeSummary}.`
        : 'No operators fired this frame.',
    };

    halted = active.length === 0 || frame >= limit;
    pushStep(
      active[0] ? cellSpan(active[0].x, active[0].y) : null,
      lastAction.detail,
      halted ? { isHalted: true } : {},
    );
    executed += 1;
  }

  if (frame >= limit && !halted) {
    const message = `Paused after ${limit} frames. Step back or edit the grid to try another path.`;
    pushStep(null, message, { isHalted: true });
  }

  return steps;
}
