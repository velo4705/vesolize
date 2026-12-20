import type { ExecutionStep } from '../../types/cartridge';

export interface WireWorldAction {
  id: number;
  label: string;
  detail: string;
}

export interface WireWorldMachineState {
  grid: string[];
  width: number;
  height: number;
  generation: number;
  heads: number;
  tails: number;
  copper: number;
  lastAction: WireWorldAction | null;
  halted: boolean;
}

const GENERATION_LIMIT = 80;

function initialState(): WireWorldMachineState {
  return {
    grid: [],
    width: 0,
    height: 0,
    generation: 0,
    heads: 0,
    tails: 0,
    copper: 0,
    lastAction: null,
    halted: false,
  };
}

function countCells(grid: string[]): { heads: number; tails: number; copper: number } {
  let heads = 0;
  let tails = 0;
  let copper = 0;
  for (const row of grid) {
    for (const char of row) {
      if (char === 'H') heads += 1;
      else if (char === 't') tails += 1;
      else if (char === '#') copper += 1;
    }
  }
  return { heads, tails, copper };
}

export function compileWireWorldTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<WireWorldMachineState>[] {
  const lines = code
    .split('\n')
    .map((line) => line.trimEnd())
    .filter((line) => line.length > 0);
  const width = Math.max(0, ...lines.map((line) => line.length));
  const height = lines.length;
  const grid = lines.map((line) => line.padEnd(width, '.').replaceAll(' ', '.'));

  for (let y = 0; y < grid.length; y += 1) {
    for (let x = 0; x < grid[y].length; x += 1) {
      if (!'.#Ht'.includes(grid[y][x])) {
        const message = `Unknown WireWorld cell "${grid[y][x]}" at ${x}, ${y}. Use ., #, H, or t.`;
        return [
          {
            stepIndex: 0,
            activeSpan: null,
            narration: message,
            output: '',
            machineState: initialState(),
            isHalted: true,
            error: message,
          },
        ];
      }
    }
  }

  const limit = Math.min(Math.max(1, maxSteps), GENERATION_LIMIT);
  let current = grid;
  let generation = 0;
  let halted = false;
  let lastAction: WireWorldAction | null = null;
  const counts = countCells(current);

  const snapshot = (): WireWorldMachineState => {
    const stateCounts = countCells(current);
    return {
      grid: [...current],
      width,
      height,
      generation,
      heads: stateCounts.heads,
      tails: stateCounts.tails,
      copper: stateCounts.copper,
      lastAction,
      halted,
    };
  };

  const steps: ExecutionStep<WireWorldMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration: `Generation 0: ${counts.heads} electron head${counts.heads === 1 ? '' : 's'}, ${counts.copper} copper cells.`,
      output: '',
      machineState: snapshot(),
    },
  ];

  while (!halted && generation < limit) {
    const next = current.map((row, y) => {
      const nextRow = row
        .split('')
        .map((char, x) => {
          if (char === 'H') return 't';
          if (char === 't') return '#';
          if (char === '#') {
            let neighbors = 0;
            for (let dy = -1; dy <= 1; dy += 1) {
              for (let dx = -1; dx <= 1; dx += 1) {
                if (dx === 0 && dy === 0) continue;
                const nx = x + dx;
                const ny = y + dy;
                if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
                if (current[ny][nx] === 'H') neighbors += 1;
              }
            }
            return neighbors === 1 || neighbors === 2 ? 'H' : '#';
          }
          return '.';
        })
        .join('');
      return nextRow === row ? row : nextRow;
    });

    const changed = next.some((row, index) => row !== current[index]);
    current = next;
    generation += 1;
    const nextCounts = countCells(current);
    lastAction = {
      id: generation,
      label: `generation ${generation}`,
      detail: `${nextCounts.heads} heads, ${nextCounts.tails} tails, ${nextCounts.copper} copper.`,
    };

    if (!changed) {
      halted = true;
      steps.push({
        stepIndex: steps.length,
        activeSpan: null,
        narration: `${lastAction.detail} The circuit settled.`,
        output: '',
        machineState: snapshot(),
        isHalted: true,
      });
      break;
    }

    if (generation >= limit) {
      halted = true;
      steps.push({
        stepIndex: steps.length,
        activeSpan: null,
        narration: `${lastAction.detail} Paused after ${limit} generations.`,
        output: '',
        machineState: snapshot(),
        isHalted: true,
      });
      break;
    }

    steps.push({
      stepIndex: steps.length,
      activeSpan: null,
      narration: lastAction.detail,
      output: '',
      machineState: snapshot(),
    });
  }

  return steps;
}
