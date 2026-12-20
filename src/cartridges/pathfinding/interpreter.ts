import type { ExecutionStep } from '../../types/cartridge';

export type PathAlgorithm = 'dijkstra' | 'astar';

export interface PathNodeView {
  x: number;
  y: number;
  g: number;
  f: number;
}

export interface PathAction {
  id: number;
  label: string;
  detail: string;
}

export interface PathfindingMachineState {
  algorithm: PathAlgorithm;
  grid: string[];
  width: number;
  height: number;
  start: { x: number; y: number } | null;
  end: { x: number; y: number } | null;
  open: PathNodeView[];
  closed: string[];
  gScore: Record<string, number>;
  fScore: Record<string, number>;
  parent: Record<string, string | null>;
  current: { x: number; y: number } | null;
  path: Array<{ x: number; y: number }>;
  found: boolean;
  lastAction: PathAction | null;
  halted: boolean;
}

const DIRECTIONS = [
  { dx: 1, dy: 0 },
  { dx: -1, dy: 0 },
  { dx: 0, dy: 1 },
  { dx: 0, dy: -1 },
];

function keyOf(x: number, y: number): string {
  return `${x},${y}`;
}

function parseCoord(key: string): { x: number; y: number } {
  const [x, y] = key.split(',').map(Number);
  return { x, y };
}

function emptyState(algorithm: PathAlgorithm): PathfindingMachineState {
  return {
    algorithm,
    grid: [],
    width: 0,
    height: 0,
    start: null,
    end: null,
    open: [],
    closed: [],
    gScore: {},
    fScore: {},
    parent: {},
    current: null,
    path: [],
    found: false,
    lastAction: null,
    halted: false,
  };
}

function compilePathfinding(
  code: string,
  algorithm: PathAlgorithm,
  maxSteps: number,
): ExecutionStep<PathfindingMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const lines = code
    .split('\n')
    .map((line) => line.trimEnd())
    .filter((line) => line.length > 0);
  const width = Math.max(0, ...lines.map((line) => line.length));
  const height = lines.length;
  const grid = lines.map((line) => line.padEnd(width, '.'));

  const startCells: Array<{ x: number; y: number }> = [];
  const endCells: Array<{ x: number; y: number }> = [];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (grid[y][x] === 'S') startCells.push({ x, y });
      if (grid[y][x] === 'E') endCells.push({ x, y });
      if (!'SE.~#'.includes(grid[y][x])) {
        const message = `Unknown terrain "${grid[y][x]}" at ${x}, ${y}. Use S, E, ., ~, or #.`;
        return [
          {
            stepIndex: 0,
            activeSpan: null,
            narration: message,
            output: '',
            machineState: emptyState(algorithm),
            isHalted: true,
            error: message,
          },
        ];
      }
    }
  }

  if (startCells.length !== 1 || endCells.length !== 1) {
    const message = 'The grid needs exactly one S and one E.';
    return [
      {
        stepIndex: 0,
        activeSpan: null,
        narration: message,
        output: '',
        machineState: emptyState(algorithm),
        isHalted: true,
        error: message,
      },
    ];
  }

  const start = startCells[0];
  const end = endCells[0];
  const gScore: Record<string, number> = { [keyOf(start.x, start.y)]: 0 };
  const fScore: Record<string, number> = { [keyOf(start.x, start.y)]: 0 };
  const parent: Record<string, string | null> = { [keyOf(start.x, start.y)]: null };
  const open: PathNodeView[] = [{ x: start.x, y: start.y, g: 0, f: 0 }];
  const closed: string[] = [];
  let current: { x: number; y: number } | null = null;
  let path: Array<{ x: number; y: number }> = [];
  let found = false;
  let lastAction: PathAction | null = null;
  let halted = false;
  let executed = 0;

  const heuristic = (x: number, y: number) =>
    algorithm === 'astar' ? Math.abs(x - end.x) + Math.abs(y - end.y) : 0;
  const cost = (x: number, y: number) => (grid[y]?.[x] === '~' ? 3 : 1);
  const startKey = keyOf(start.x, start.y);
  fScore[startKey] = heuristic(start.x, start.y);
  open[0].f = fScore[startKey];

  const snapshot = (): PathfindingMachineState => ({
    algorithm,
    grid: [...grid],
    width,
    height,
    start,
    end,
    open: open.map((node) => ({ ...node })),
    closed: [...closed],
    gScore: { ...gScore },
    fScore: { ...fScore },
    parent: { ...parent },
    current: current ? { ...current } : null,
    path: path.map((cell) => ({ ...cell })),
    found,
    lastAction,
    halted,
  });

  const steps: ExecutionStep<PathfindingMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration: `${algorithm === 'astar' ? 'A*' : 'Dijkstra'} starts at S (${start.x}, ${start.y}) and targets E (${end.x}, ${end.y}). Open cells are popped by lowest f.`,
      output: '',
      machineState: snapshot(),
    },
  ];

  const pushStep = (
    detail: string,
    extras: { isHalted?: boolean; error?: string } = {},
  ) => {
    lastAction = { id: executed, label: 'search', detail };
    steps.push({
      stepIndex: steps.length,
      activeSpan: null,
      narration: detail,
      output: '',
      machineState: snapshot(),
      ...extras,
    });
    executed += 1;
  };

  while (open.length > 0 && executed < limit) {
    open.sort(
      (left, right) =>
        left.f - right.f ||
        heuristic(left.x, left.y) - heuristic(right.x, right.y) ||
        left.y - right.y ||
        left.x - right.x,
    );
    const node = open.shift() as PathNodeView;
    current = { x: node.x, y: node.y };
    const currentKey = keyOf(node.x, node.y);

    if (node.x === end.x && node.y === end.y) {
      let cursor: string | null = currentKey;
      const trail: Array<{ x: number; y: number }> = [];
      while (cursor) {
        trail.push(parseCoord(cursor));
        cursor = parent[cursor] ?? null;
      }
      path = trail.reverse();
      found = true;
      halted = true;
      pushStep(
        `Reached E at cost ${node.g}. The optimal path has ${path.length} cells.`,
        { isHalted: true },
      );
      break;
    }

    if (!closed.includes(currentKey)) closed.push(currentKey);

    let relaxed = 0;
    for (const { dx, dy } of DIRECTIONS) {
      const nx = node.x + dx;
      const ny = node.y + dy;
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
      if (grid[ny][nx] === '#') continue;
      const neighborKey = keyOf(nx, ny);
      if (closed.includes(neighborKey)) continue;
      const tentative = node.g + cost(nx, ny);
      if (gScore[neighborKey] === undefined || tentative < gScore[neighborKey]) {
        gScore[neighborKey] = tentative;
        fScore[neighborKey] = tentative + heuristic(nx, ny);
        parent[neighborKey] = currentKey;
        const existing = open.findIndex((item) => item.x === nx && item.y === ny);
        const nextNode = { x: nx, y: ny, g: tentative, f: fScore[neighborKey] };
        if (existing >= 0) open[existing] = nextNode;
        else open.push(nextNode);
        relaxed += 1;
      }
    }

    pushStep(
      `Pop (${node.x}, ${node.y}) with g=${node.g}, f=${node.f}. Relaxed ${relaxed} neighbour${relaxed === 1 ? '' : 's'}.`,
    );
  }

  if (!halted) {
    if (executed >= limit) {
      const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
      pushStep(message, { isHalted: true, error: message });
    } else {
      halted = true;
      pushStep('The open set is empty. No path reaches E.', { isHalted: true });
    }
  }

  return steps;
}

export function compileDijkstraTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<PathfindingMachineState>[] {
  return compilePathfinding(code, 'dijkstra', maxSteps);
}

export function compileAStarTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<PathfindingMachineState>[] {
  return compilePathfinding(code, 'astar', maxSteps);
}
