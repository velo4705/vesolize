import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export interface WierdAction {
  id: number;
  label: string;
  detail: string;
}

export interface WierdMachineState {
  grid: string[];
  width: number;
  height: number;
  ip: { x: number; y: number };
  incoming: { dx: number; dy: number } | null;
  outgoing: { dx: number; dy: number } | null;
  angle: number | null;
  command: string | null;
  stack: number[];
  lastAction: WierdAction | null;
  halted: boolean;
}

const NEIGHBORS = [
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [-1, -1],
  [0, -1],
  [1, -1],
] as const;

function emptyState(): WierdMachineState {
  return {
    grid: [],
    width: 0,
    height: 0,
    ip: { x: 0, y: 0 },
    incoming: null,
    outgoing: null,
    angle: null,
    command: null,
    stack: [],
    lastAction: null,
    halted: false,
  };
}

function vectorAngle(vector: { dx: number; dy: number }): number {
  return (Math.atan2(vector.dy, vector.dx) * 180) / Math.PI;
}

function turnAngle(
  incoming: { dx: number; dy: number } | null,
  outgoing: { dx: number; dy: number } | null,
): number {
  if (!incoming || !outgoing) return 0;
  let difference = vectorAngle(outgoing) - vectorAngle(incoming);
  while (difference <= -180) difference += 360;
  while (difference > 180) difference -= 360;
  if (Math.abs(difference) === 180) return 180;
  return difference;
}

function commandFor(angle: number): { command: string; action: string } {
  const magnitude = Math.abs(angle);
  if (magnitude < 22.5) return { command: 'NOP', action: 'straight' };
  if (magnitude < 67.5) return { command: 'PUSH 1', action: '45 degree push' };
  if (magnitude < 112.5) {
    return angle > 0
      ? { command: 'ADD', action: '90 degree right' }
      : { command: 'SUB', action: '90 degree left' };
  }
  if (magnitude < 157.5) return { command: 'BRANCH', action: '135 degree branch' };
  return { command: 'OUT / HALT', action: '180 degree U-turn' };
}

export function compileWierdTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<WierdMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const lines = code.split('\n');
  const height = lines.length;
  const width = Math.max(1, ...lines.map((line) => line.length));
  const grid = lines.map((line) => line.padEnd(width, ' '));
  let start: { x: number; y: number } | null = null;
  let offset = 0;
  const lineStarts: number[] = [];
  for (const line of lines) {
    lineStarts.push(offset);
    offset += line.length + 1;
  }

  for (let y = 0; y < height && !start; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (grid[y][x] === '#') {
        start = { x, y };
        break;
      }
    }
  }

  if (!start) {
    const message = 'Draw a # path first. Wierd follows connected # cells.';
    return [
      {
        stepIndex: 0,
        activeSpan: null,
        narration: message,
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: message,
      },
    ];
  }

  const stack: number[] = [];
  let current = start;
  let previous: { x: number; y: number } | null = null;
  let incoming: { dx: number; dy: number } | null = null;
  let outgoing: { dx: number; dy: number } | null = null;
  let angle: number | null = null;
  let command: string | null = null;
  let lastAction: WierdAction | null = null;
  let halted = false;
  let output = '';
  let executed = 0;
  const seen = new Set<string>();
  const visited = new Set<string>([`${start.x},${start.y}`]);

  const cellSpan = (x: number, y: number): TokenSpan | null => {
    if (x >= (lines[y]?.length ?? 0)) return null;
    return { from: lineStarts[y] + x, to: lineStarts[y] + x + 1 };
  };

  const snapshot = (): WierdMachineState => ({
    grid: [...grid],
    width,
    height,
    ip: { ...current },
    incoming: incoming ? { ...incoming } : null,
    outgoing: outgoing ? { ...outgoing } : null,
    angle,
    command,
    stack: [...stack],
    lastAction,
    halted,
  });

  const steps: ExecutionStep<WierdMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration: `Start at ${start.x}, ${start.y}. Each bend angle becomes an instruction.`,
      output,
      machineState: snapshot(),
    },
  ];

  const pop = (): number => stack.pop() ?? 0;

  while (!halted && executed < limit) {
    const key = `${current.x},${current.y},${incoming?.dx ?? 0},${incoming?.dy ?? 0},${stack.join(',')}`;
    if (seen.has(key)) {
      halted = true;
      lastAction = {
        id: executed,
        label: 'loop',
        detail: 'The pointer returned to the same cell with the same direction and stack.',
      };
      steps.push({
        stepIndex: steps.length,
        activeSpan: cellSpan(current.x, current.y),
        narration: lastAction.detail,
        output,
        machineState: snapshot(),
        isHalted: true,
      });
      break;
    }
    seen.add(key);

    const candidates = NEIGHBORS.filter(([dx, dy]) => {
      const nx = current.x + dx;
      const ny = current.y + dy;
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) return false;
      if (grid[ny][nx] !== '#') return false;
      if (previous && nx === previous.x && ny === previous.y) return false;
      if (visited.has(`${nx},${ny}`)) return false;
      return true;
    }).map(([dx, dy]) => {
      const vector = { dx, dy };
      const turn = turnAngle(incoming, vector);
      return { dx, dy, turn, magnitude: Math.abs(turn) };
    });

    candidates.sort((left, right) => {
      if (left.magnitude !== right.magnitude) return left.magnitude - right.magnitude;
      return NEIGHBORS.findIndex(([dx, dy]) => dx === left.dx && dy === left.dy) -
        NEIGHBORS.findIndex(([dx, dy]) => dx === right.dx && dy === right.dy);
    });

    const next = candidates[0] ?? null;
    outgoing = next ? { dx: next.dx, dy: next.dy } : null;
    angle = next ? turnAngle(incoming, outgoing) : 180;
    const mapped = commandFor(angle);
    command = mapped.command;
    let detail = `${mapped.action}: ${mapped.command}.`;

    if (mapped.command === 'PUSH 1') {
      stack.push(1);
      detail += ' Push 1.';
    } else if (mapped.command === 'ADD') {
      const b = pop();
      const a = pop();
      stack.push(a + b);
      detail += ` ${a} + ${b} = ${a + b}.`;
    } else if (mapped.command === 'SUB') {
      const b = pop();
      const a = pop();
      stack.push(a - b);
      detail += ` ${a} - ${b} = ${a - b}.`;
    } else if (mapped.command === 'BRANCH') {
      const value = pop();
      detail += ` Pop ${value}.`;
      if (value === 0) {
        halted = true;
        detail += ' Zero, so halt the branch.';
      }
    } else if (mapped.command === 'OUT / HALT') {
      const value = pop();
      const text = value >= 32 && value <= 126 ? String.fromCharCode(value) : String(value);
      output += text;
      halted = true;
      detail += ` Output ${JSON.stringify(text)} and halt.`;
    }

    lastAction = { id: executed, label: mapped.command, detail };
    steps.push({
      stepIndex: steps.length,
      activeSpan: cellSpan(current.x, current.y),
      narration: detail,
      output,
      machineState: snapshot(),
      isHalted: halted,
    });
    executed += 1;

    if (halted) break;
    if (!next) {
      halted = true;
      break;
    }
    previous = current;
    current = { x: current.x + next.dx, y: current.y + next.dy };
    visited.add(`${current.x},${current.y}`);
    incoming = outgoing;
  }

  if (!halted && executed >= limit) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    steps.push({
      stepIndex: steps.length,
      activeSpan: null,
      narration: message,
      output,
      machineState: snapshot(),
      isHalted: true,
      error: message,
    });
  }

  return steps;
}
