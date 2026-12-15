import type { ExecutionStep } from '../../types/cartridge';
import {
  BLACK_INDEX,
  WHITE_INDEX,
  colorAt,
  parsePietGrid,
  type PietGrid,
} from './colors';

const DIRECTIONS = [
  { dx: 1, dy: 0, name: 'right' },
  { dx: 0, dy: 1, name: 'down' },
  { dx: -1, dy: 0, name: 'left' },
  { dx: 0, dy: -1, name: 'up' },
];

const OPCODES = [
  'nop',
  'push',
  'pop',
  'add',
  'subtract',
  'multiply',
  'divide',
  'mod',
  'not',
  'greater',
  'pointer',
  'switch',
  'duplicate',
  'roll',
  'in(number)',
  'in(char)',
  'out(number)',
  'out(char)',
];

export interface PietBlock {
  color: number;
  cells: number[];
  size: number;
}

export interface PietTransition {
  fromColor: number;
  toColor: number;
  deltaHue: number;
  deltaLightness: number;
  opcode: number;
  opcodeName: string;
}

export interface PietAction {
  id: number;
  label: string;
  detail: string;
}

export interface PietMachineState {
  ip: { x: number; y: number };
  dp: number;
  cc: number;
  stack: number[];
  currentColor: number;
  currentBlockSize: number;
  lastTransition: PietTransition | null;
  lastAction: PietAction | null;
  halted: boolean;
}

function cellAt(grid: PietGrid, x: number, y: number): number | null {
  if (x < 0 || y < 0 || x >= grid.width || y >= grid.height) return null;
  return grid.pixels[y * grid.width + x];
}

function floodFill(grid: PietGrid, startX: number, startY: number): PietBlock {
  const color = cellAt(grid, startX, startY) ?? BLACK_INDEX;
  const cells: number[] = [];
  const seen = new Set<number>();
  const queue: Array<[number, number]> = [[startX, startY]];

  while (queue.length > 0) {
    const [x, y] = queue.shift() as [number, number];
    const index = y * grid.width + x;
    if (seen.has(index)) continue;
    if (cellAt(grid, x, y) !== color) continue;
    seen.add(index);
    cells.push(index);
    queue.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }

  return { color, cells, size: cells.length };
}

function edgeCell(block: PietBlock, grid: PietGrid, dp: number, cc: number): { x: number; y: number } | null {
  if (block.cells.length === 0) return null;
  const points = block.cells.map((index) => ({
    x: index % grid.width,
    y: Math.floor(index / grid.width),
  }));

  if (dp === 0) {
    const maxX = Math.max(...points.map((point) => point.x));
    const edge = points.filter((point) => point.x === maxX);
    const y = cc === 0 ? Math.min(...edge.map((p) => p.y)) : Math.max(...edge.map((p) => p.y));
    return { x: maxX, y };
  }

  if (dp === 1) {
    const maxY = Math.max(...points.map((point) => point.y));
    const edge = points.filter((point) => point.y === maxY);
    const x = cc === 0 ? Math.max(...edge.map((p) => p.x)) : Math.min(...edge.map((p) => p.x));
    return { x, y: maxY };
  }

  if (dp === 2) {
    const minX = Math.min(...points.map((point) => point.x));
    const edge = points.filter((point) => point.x === minX);
    const y = cc === 0 ? Math.max(...edge.map((p) => p.y)) : Math.min(...edge.map((p) => p.y));
    return { x: minX, y };
  }

  const minY = Math.min(...points.map((point) => point.y));
  const edge = points.filter((point) => point.y === minY);
  const x = cc === 0 ? Math.min(...edge.map((p) => p.x)) : Math.max(...edge.map((p) => p.x));
  return { x, y: minY };
}

function slideWhite(
  grid: PietGrid,
  x: number,
  y: number,
  dp: number,
): { x: number; y: number } | null {
  const { dx, dy } = DIRECTIONS[dp];
  let currentX = x;
  let currentY = y;

  while (cellAt(grid, currentX, currentY) === WHITE_INDEX) {
    currentX += dx;
    currentY += dy;
  }

  const color = cellAt(grid, currentX, currentY);
  if (color === null || color === BLACK_INDEX) return null;
  return { x: currentX, y: currentY };
}

function initialState(): PietMachineState {
  return {
    ip: { x: 0, y: 0 },
    dp: 0,
    cc: 0,
    stack: [],
    currentColor: BLACK_INDEX,
    currentBlockSize: 0,
    lastTransition: null,
    lastAction: null,
    halted: false,
  };
}

export function compilePietTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<PietMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const parsed = parsePietGrid(code);

  if (parsed.error || !parsed.grid) {
    return [
      {
        stepIndex: 0,
        activeSpan: null,
        narration: `I can't run this canvas yet: ${parsed.error ?? 'unknown grid error'}`,
        output: '',
        machineState: initialState(),
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  const grid = parsed.grid;
  let ip = { x: 0, y: 0 };
  let dp = 0;
  let cc = 0;
  let stack: number[] = [];
  let block = floodFill(grid, ip.x, ip.y);
  let lastTransition: PietTransition | null = null;
  let lastAction: PietAction | null = null;
  let output = '';
  let halted = false;
  let executed = 0;

  if (block.color === WHITE_INDEX) {
    const slid = slideWhite(grid, ip.x, ip.y, dp);
    if (!slid) {
      return [
        {
          stepIndex: 0,
          activeSpan: null,
          narration:
            'The starting pixel is white, and there is no color block to slide into. Paint a color or change the direction.',
          output: '',
          machineState: {
            ...initialState(),
            ip,
            currentColor: block.color,
            currentBlockSize: block.size,
            halted: true,
          },
          isHalted: true,
          error: 'The starting white region has no exit.',
        },
      ];
    }
    ip = slid;
    block = floodFill(grid, ip.x, ip.y);
  }

  if (block.color === BLACK_INDEX) {
    return [
      {
        stepIndex: 0,
        activeSpan: null,
        narration:
          'The starting pixel is black, so the instruction pointer has nowhere to go. Paint a color at the top left.',
        output: '',
        machineState: {
          ...initialState(),
          ip,
          currentColor: block.color,
          currentBlockSize: block.size,
          halted: true,
        },
        isHalted: true,
        error: 'The starting pixel is black.',
      },
    ];
  }

  const snapshot = (): PietMachineState => ({
    ip: { ...ip },
    dp,
    cc,
    stack: [...stack],
    currentColor: block.color,
    currentBlockSize: block.size,
    lastTransition: lastTransition ? { ...lastTransition } : null,
    lastAction,
    halted,
  });

  const steps: ExecutionStep<PietMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration: `Start in the ${colorAt(block.color).name} codel. It has ${block.size} pixel${block.size === 1 ? '' : 's'}.`,
      output,
      machineState: snapshot(),
    },
  ];

  const pushStep = (
    narration: string,
    extras: { isHalted?: boolean; error?: string } = {},
  ) => {
    steps.push({
      stepIndex: steps.length,
      activeSpan: null,
      narration,
      output,
      machineState: snapshot(),
      ...extras,
    });
  };

  const pop = (): number => stack.pop() ?? 0;
  const seenBlocks = new Set<number>([Math.min(...block.cells)]);

  while (!halted && executed < limit) {
    let target: { x: number; y: number } | null = null;
    let targetDp = dp;
    let targetCc = cc;

    for (let attempt = 0; attempt < 8; attempt += 1) {
      const edge = edgeCell(block, grid, targetDp, targetCc);
      if (edge) {
        const { dx, dy } = DIRECTIONS[targetDp];
        const nextX = edge.x + dx;
        const nextY = edge.y + dy;
        const nextColor = cellAt(grid, nextX, nextY);

        if (nextColor !== null && nextColor !== BLACK_INDEX) {
          if (nextColor === WHITE_INDEX) {
            const slid = slideWhite(grid, nextX, nextY, targetDp);
            if (slid) {
              target = slid;
              break;
            }
          } else {
            target = { x: nextX, y: nextY };
            break;
          }
        }
      }

      targetCc = 1 - targetCc;
      if (attempt % 2 === 1) targetDp = (targetDp + 1) % 4;
    }

    if (!target) {
      halted = true;
      pushStep('No edge leads to another color block, so the program halts.', {
        isHalted: true,
      });
      break;
    }

    const targetBlock = floodFill(grid, target.x, target.y);
    const targetBlockId = Math.min(...targetBlock.cells);
    if (seenBlocks.has(targetBlockId)) {
      halted = true;
      lastAction = {
        id: executed,
        label: 'cycle',
        detail:
          'The pointer returned to a codel it has already visited, so the playground stops the trace.',
      };
      pushStep(lastAction.detail, { isHalted: true });
      break;
    }
    seenBlocks.add(targetBlockId);

    dp = targetDp;
    cc = targetCc;
    const fromColor = block.color;
    const fromSize = block.size;
    ip = target;
    block = targetBlock;

    const from = colorAt(fromColor);
    const to = colorAt(block.color);
    const deltaHue = ((to.hue - from.hue) % 6 + 6) % 6;
    const deltaLightness = ((to.lightness - from.lightness) % 3 + 3) % 3;
    const opcode = deltaHue * 3 + deltaLightness;
    const opcodeName = OPCODES[opcode] ?? 'nop';

    let detail = `Enter ${to.name} from ${from.name}: hue +${deltaHue}, lightness +${deltaLightness}, opcode ${opcode} (${opcodeName}).`;

    switch (opcode) {
      case 1:
        stack.push(fromSize);
        detail += ` Push ${fromSize}.`;
        break;
      case 2: {
        const value = pop();
        detail += ` Pop ${value}.`;
        break;
      }
      case 3: {
        const b = pop();
        const a = pop();
        stack.push(a + b);
        detail += ` ${a} + ${b} = ${a + b}.`;
        break;
      }
      case 4: {
        const b = pop();
        const a = pop();
        stack.push(a - b);
        detail += ` ${a} - ${b} = ${a - b}.`;
        break;
      }
      case 5: {
        const b = pop();
        const a = pop();
        stack.push(a * b);
        detail += ` ${a} * ${b} = ${a * b}.`;
        break;
      }
      case 6: {
        const b = pop();
        const a = pop();
        const result = b === 0 ? 0 : Math.trunc(a / b);
        stack.push(result);
        detail += b === 0 ? ' Divide by zero, pushed 0.' : ` ${a} / ${b} = ${result}.`;
        break;
      }
      case 7: {
        const b = pop();
        const a = pop();
        const result = b === 0 ? 0 : a % b;
        stack.push(result);
        detail += b === 0 ? ' Modulo by zero, pushed 0.' : ` ${a} % ${b} = ${result}.`;
        break;
      }
      case 8: {
        const value = pop();
        const result = value === 0 ? 1 : 0;
        stack.push(result);
        detail += ` Not ${value} = ${result}.`;
        break;
      }
      case 9: {
        const b = pop();
        const a = pop();
        const result = a > b ? 1 : 0;
        stack.push(result);
        detail += ` ${a} > ${b} is ${result}.`;
        break;
      }
      case 10: {
        const amount = pop();
        dp = (((dp + amount) % 4) + 4) % 4;
        detail += ` Rotate the direction pointer by ${amount}.`;
        break;
      }
      case 11: {
        const amount = pop();
        if (Math.abs(amount) % 2 === 1) cc = 1 - cc;
        detail += ` Toggle the codel chooser ${amount} time${Math.abs(amount) === 1 ? '' : 's'}.`;
        break;
      }
      case 12: {
        const value = stack[stack.length - 1] ?? 0;
        stack.push(value);
        detail += ` Duplicate ${value}.`;
        break;
      }
      case 13: {
        const rolls = pop();
        const depth = pop();
        if (depth > 0 && depth <= stack.length) {
          const items = stack.splice(stack.length - depth);
          const shift = ((rolls % depth) + depth) % depth;
          const rolled = [...items.slice(-shift), ...items.slice(0, -shift)];
          stack.push(...rolled);
        }
        detail += ` Roll ${depth} item${depth === 1 ? '' : 's'} by ${rolls}.`;
        break;
      }
      case 14:
      case 15:
        stack.push(0);
        detail += ' No input is wired to this canvas, so push 0.';
        break;
      case 16: {
        const value = pop();
        output += `${value}`;
        detail += ` Print ${value}.`;
        break;
      }
      case 17: {
        const value = pop();
        output += String.fromCharCode(value);
        detail += ` Print character code ${value}.`;
        break;
      }
      default:
        detail += ' No-op.';
        break;
    }

    lastTransition = {
      fromColor,
      toColor: block.color,
      deltaHue,
      deltaLightness,
      opcode,
      opcodeName,
    };
    lastAction = {
      id: executed,
      label: opcodeName,
      detail,
    };

    pushStep(detail);
    executed += 1;
  }

  if (!halted && executed >= limit) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(message, { isHalted: true, error: message });
  }

  return steps;
}
