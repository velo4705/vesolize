import type { ExecutionStep } from '../../types/cartridge';

export interface LifeCell {
  x: number;
  y: number;
}

export interface LifeBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export interface LifeAction {
  id: number;
  label: string;
  detail: string;
}

export interface LifeMachineState {
  generation: number;
  live: LifeCell[];
  born: LifeCell[];
  died: LifeCell[];
  population: number;
  bounds: LifeBounds;
  lastAction: LifeAction | null;
  halted: boolean;
}

const NEIGHBORS = [
  [-1, -1],
  [0, -1],
  [1, -1],
  [-1, 0],
  [1, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
] as const;

export const LIFE_GENERATION_LIMIT = 120;

function sortCells(cells: LifeCell[]): LifeCell[] {
  return [...cells].sort((left, right) => left.y - right.y || left.x - right.x);
}

function normalize(cells: LifeCell[]): LifeCell[] {
  if (cells.length === 0) return [];
  const minX = Math.min(...cells.map((cell) => cell.x));
  const minY = Math.min(...cells.map((cell) => cell.y));
  return sortCells(cells.map((cell) => ({ x: cell.x - minX, y: cell.y - minY })));
}

function boundsOf(cells: LifeCell[]): LifeBounds {
  if (cells.length === 0) return { minX: 0, maxX: 0, minY: 0, maxY: 0 };
  return {
    minX: Math.min(...cells.map((cell) => cell.x)),
    maxX: Math.max(...cells.map((cell) => cell.x)),
    minY: Math.min(...cells.map((cell) => cell.y)),
    maxY: Math.max(...cells.map((cell) => cell.y)),
  };
}

function parseRle(body: string): LifeCell[] {
  const cells: LifeCell[] = [];
  let x = 0;
  let y = 0;
  let count = '';

  for (const char of body) {
    if (/\d/.test(char)) {
      count += char;
      continue;
    }
    const repeat = count ? Number(count) : 1;
    count = '';
    if (char === 'b') x += repeat;
    else if (char === 'o') {
      for (let index = 0; index < repeat; index += 1) cells.push({ x: x + index, y });
      x += repeat;
    } else if (char === '$') {
      y += repeat;
      x = 0;
    } else if (char === '!') break;
  }

  return cells;
}

function parsePattern(code: string): { cells?: LifeCell[]; error?: string } {
  const trimmed = code.trim();
  if (!trimmed) return { error: 'Paint a pattern first. O or # is alive, and . is dead.' };

  const looksLikeRle =
    /^x\s*=/i.test(trimmed) || /^[bo$!\d\s]+$/i.test(trimmed) && /[bo$!]/i.test(trimmed);
  if (looksLikeRle) {
    const body = trimmed
      .split('\n')
      .filter((line) => !/^x\s*=/i.test(line.trim()))
      .join('')
      .replace(/\s/g, '');
    return { cells: normalize(parseRle(body)) };
  }

  const cells: LifeCell[] = [];
  code.split('\n').forEach((line, y) => {
    for (let x = 0; x < line.length; x += 1) {
      const char = line[x];
      if (char === 'O' || char === 'o' || char === '#' || char === '*') cells.push({ x, y });
    }
  });

  if (cells.length === 0) {
    return { error: 'No live cells found. Use O or # for alive cells.' };
  }

  return { cells: normalize(cells) };
}

function nextGeneration(live: LifeCell[]): { live: LifeCell[]; born: LifeCell[]; died: LifeCell[] } {
  const counts = new Map<string, number>();
  const liveKeys = new Set(live.map((cell) => `${cell.x},${cell.y}`));

  for (const cell of live) {
    for (const [dx, dy] of NEIGHBORS) {
      const key = `${cell.x + dx},${cell.y + dy}`;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }

  const survivors: LifeCell[] = [];
  const died: LifeCell[] = [];
  for (const cell of live) {
    const count = counts.get(`${cell.x},${cell.y}`) ?? 0;
    if (count === 2 || count === 3) survivors.push(cell);
    else died.push(cell);
  }

  const born: LifeCell[] = [];
  for (const [key, count] of counts) {
    if (count === 3 && !liveKeys.has(key)) {
      const [x, y] = key.split(',').map(Number);
      born.push({ x, y });
    }
  }

  return {
    live: sortCells([...survivors, ...born]),
    born: sortCells(born),
    died: sortCells(died),
  };
}

function emptyState(cells: LifeCell[] = []): LifeMachineState {
  return {
    generation: 0,
    live: cells,
    born: [],
    died: [],
    population: cells.length,
    bounds: boundsOf(cells),
    lastAction: null,
    halted: false,
  };
}

export function compileLifeTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<LifeMachineState>[] {
  const parsed = parsePattern(code);
  if (parsed.error || !parsed.cells) {
    return [
      {
        stepIndex: 0,
        activeSpan: null,
        narration: parsed.error ?? 'The pattern could not be read.',
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  const limit = Math.min(Math.max(1, maxSteps), LIFE_GENERATION_LIMIT);
  let live = parsed.cells;
  let generation = 0;
  let born: LifeCell[] = [];
  let died: LifeCell[] = [];
  let lastAction: LifeAction | null = null;
  let halted = false;
  let output = '';

  const snapshot = (): LifeMachineState => ({
    generation,
    live: live.map((cell) => ({ ...cell })),
    born: born.map((cell) => ({ ...cell })),
    died: died.map((cell) => ({ ...cell })),
    population: live.length,
    bounds: boundsOf(live),
    lastAction,
    halted,
  });

  const steps: ExecutionStep<LifeMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration: `Generation 0 has ${live.length} live cell${live.length === 1 ? '' : 's'}. Conway's rule is B3/S23.`,
      output,
      machineState: snapshot(),
    },
  ];

  const pushStep = (narration: string, extras: { isHalted?: boolean } = {}) => {
    steps.push({
      stepIndex: steps.length,
      activeSpan: null,
      narration,
      output,
      machineState: snapshot(),
      ...extras,
    });
  };

  while (!halted && generation < limit) {
    const next = nextGeneration(live);
    live = next.live;
    born = next.born;
    died = next.died;
    generation += 1;
    lastAction = {
      id: generation,
      label: `generation ${generation}`,
      detail: `${born.length} born, ${died.length} died, ${live.length} alive.`,
    };

    if (live.length === 0) {
      halted = true;
      output += `generation ${generation}: population died out\n`;
      pushStep('The population died out.', { isHalted: true });
      break;
    }

    pushStep(lastAction.detail);

    if (generation >= limit) {
      halted = true;
      output += `generation ${generation}: ${live.length} live cells\n`;
      pushStep(`Generation ${generation}. The playground stops after ${limit} generations.`, {
        isHalted: true,
      });
    }
  }

  return steps;
}
