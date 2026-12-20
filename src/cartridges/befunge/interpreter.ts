import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export interface BefungeCell {
  x: number;
  y: number;
  char: string;
}

export interface BefungeAction {
  id: number;
  char: string;
  label: string;
  detail: string;
}

export interface BefungeMachineState {
  grid: string[];
  width: number;
  height: number;
  ip: { x: number; y: number };
  direction: { dx: number; dy: number };
  stack: number[];
  stringMode: boolean;
  lastCell: BefungeCell | null;
  lastAction: BefungeAction | null;
  inputIndex: number;
  inputLength: number;
}

const DIRECTIONS = {
  right: { dx: 1, dy: 0 },
  left: { dx: -1, dy: 0 },
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
};

function directionName(direction: { dx: number; dy: number }): string {
  if (direction.dx === 1) return 'right';
  if (direction.dx === -1) return 'left';
  if (direction.dy === 1) return 'down';
  return 'up';
}

function compileBefunge(
  code: string,
  input: string,
  maxSteps: number,
  dialect: '93' | '98',
): ExecutionStep<BefungeMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const sourceLines = code.split('\n');
  const width = Math.max(80, ...sourceLines.map((line) => line.length));
  const height = Math.max(25, sourceLines.length);
  const lineStarts: number[] = [];
  let sourceOffset = 0;
  for (const line of sourceLines) {
    lineStarts.push(sourceOffset);
    sourceOffset += line.length + 1;
  }

  let grid = Array.from({ length: height }, (_, y) => {
    const line = sourceLines[y] ?? '';
    return (line + ' '.repeat(width)).slice(0, width);
  });

  const cellSpan = (x: number, y: number): TokenSpan | null => {
    const line = sourceLines[y];
    if (!line || x >= line.length) return null;
    const from = lineStarts[y] + x;
    return { from, to: from + 1 };
  };

  let ip = { x: 0, y: 0 };
  let direction = { ...DIRECTIONS.right };
  let stack: number[] = [];
  let stringMode = false;
  let lastCell: BefungeCell | null = null;
  let lastAction: BefungeAction | null = null;
  let inputIndex = 0;
  let output = '';
  let executed = 0;

  const snapshot = (): BefungeMachineState => ({
    grid: [...grid],
    width,
    height,
    ip: { ...ip },
    direction: { ...direction },
    stack: [...stack],
    stringMode,
    lastCell: lastCell ? { ...lastCell } : null,
    lastAction,
    inputIndex,
    inputLength: input.length,
  });

  const steps: ExecutionStep<BefungeMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'The instruction pointer starts at the top left, facing right. Befunge code is a 2D grid, so direction changes which cell runs next.',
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
      output,
      machineState: snapshot(),
      ...extras,
    });
  };

  if (code.trim() === '') {
    pushStep(null, 'Done. The playfield is empty.', { isHalted: true });
    return steps;
  }

  const pop = (): number => stack.pop() ?? 0;

  const readInteger = (): number => {
    while (inputIndex < input.length && /\s/.test(input[inputIndex])) inputIndex += 1;
    const start = inputIndex;
    if (input[inputIndex] === '-' || input[inputIndex] === '+') inputIndex += 1;
    while (inputIndex < input.length && /\d/.test(input[inputIndex])) inputIndex += 1;
    if (start === inputIndex) return 0;
    const parsed = Number.parseInt(input.slice(start, inputIndex), 10);
    return Number.isNaN(parsed) ? 0 : parsed;
  };

  while (executed < limit) {
    const x = ip.x;
    const y = ip.y;
    const char = grid[y]?.[x] ?? ' ';
    const span = cellSpan(x, y);
    lastCell = { x, y, char };

    let narration = '';
    let halted = false;
    let moves = 1;

    if (stringMode) {
      if (char === '"') {
        stringMode = false;
        narration = 'Close string mode.';
      } else {
        stack.push(char.charCodeAt(0));
        narration = `String mode pushes the character code for ${JSON.stringify(char)}.`;
      }
    } else if (char >= '0' && char <= '9') {
      stack.push(Number(char));
      narration = `Push ${char} onto the stack.`;
    } else {
      switch (char) {
        case ' ':
          narration = 'Space is a no-op.';
          break;
        case '+': {
          const b = pop();
          const a = pop();
          stack.push(a + b);
          narration = `Add: ${a} + ${b} = ${a + b}.`;
          break;
        }
        case '-': {
          const b = pop();
          const a = pop();
          stack.push(a - b);
          narration = `Subtract: ${a} - ${b} = ${a - b}.`;
          break;
        }
        case '*': {
          const b = pop();
          const a = pop();
          stack.push(a * b);
          narration = `Multiply: ${a} * ${b} = ${a * b}.`;
          break;
        }
        case '/': {
          const b = pop();
          const a = pop();
          const result = b === 0 ? 0 : Math.trunc(a / b);
          stack.push(result);
          narration =
            b === 0 ? 'Divide by zero, pushed 0.' : `Divide: ${a} / ${b} = ${result}.`;
          break;
        }
        case '%': {
          const b = pop();
          const a = pop();
          const result = b === 0 ? 0 : a % b;
          stack.push(result);
          narration =
            b === 0 ? 'Modulo by zero, pushed 0.' : `Modulo: ${a} % ${b} = ${result}.`;
          break;
        }
        case '!': {
          const value = pop();
          const result = value === 0 ? 1 : 0;
          stack.push(result);
          narration = `Logical not: ${value} becomes ${result}.`;
          break;
        }
        case '`': {
          const b = pop();
          const a = pop();
          const result = a > b ? 1 : 0;
          stack.push(result);
          narration = `Greater than: ${a} > ${b} is ${result === 1 ? 'true' : 'false'}.`;
          break;
        }
        case '>':
          direction = { ...DIRECTIONS.right };
          narration = 'Turn right.';
          break;
        case '<':
          direction = { ...DIRECTIONS.left };
          narration = 'Turn left.';
          break;
        case '^':
          direction = { ...DIRECTIONS.up };
          narration = 'Turn up.';
          break;
        case 'v':
          direction = { ...DIRECTIONS.down };
          narration = 'Turn down.';
          break;
        case '?': {
          const options = [
            DIRECTIONS.right,
            DIRECTIONS.left,
            DIRECTIONS.up,
            DIRECTIONS.down,
          ];
          direction = { ...options[(executed + x + y) % options.length] };
          narration = `Pick a direction: ${directionName(direction)}.`;
          break;
        }
        case '_': {
          const value = pop();
          direction = value === 0 ? { ...DIRECTIONS.right } : { ...DIRECTIONS.left };
          narration = value === 0 ? 'Zero, so go right.' : 'Non-zero, so go left.';
          break;
        }
        case '|': {
          const value = pop();
          direction = value === 0 ? { ...DIRECTIONS.down } : { ...DIRECTIONS.up };
          narration = value === 0 ? 'Zero, so go down.' : 'Non-zero, so go up.';
          break;
        }
        case '"':
          stringMode = true;
          narration = 'Enter string mode. Characters become stack values until the next quote.';
          break;
        case ':': {
          const value = stack[stack.length - 1] ?? 0;
          stack.push(value);
          narration = `Duplicate ${value}.`;
          break;
        }
        case '\\': {
          const a = pop();
          const b = pop();
          stack.push(a, b);
          narration = `Swap ${b} and ${a}.`;
          break;
        }
        case '$': {
          const value = pop();
          narration = `Discard ${value}.`;
          break;
        }
        case '.': {
          const value = pop();
          output += `${value} `;
          narration = `Print the integer ${value}.`;
          break;
        }
        case ',': {
          const value = pop();
          output += String.fromCharCode(value);
          narration = `Print character code ${value}.`;
          break;
        }
        case '#':
          moves = 2;
          narration = 'Bridge: skip the next cell.';
          break;
        case 'g': {
          const getY = pop();
          const getX = pop();
          const value = grid[getY]?.[getX]?.charCodeAt(0) ?? 0;
          stack.push(value);
          narration = `Get the character at (${getX}, ${getY}): ${value}.`;
          break;
        }
        case 'p': {
          const putY = pop();
          const putX = pop();
          const value = pop();
          if (grid[putY] !== undefined && putX >= 0 && putX < width) {
            const row = grid[putY];
            grid = [
              ...grid.slice(0, putY),
              `${row.slice(0, putX)}${String.fromCharCode(value & 255)}${row.slice(putX + 1)}`,
              ...grid.slice(putY + 1),
            ];
          }
          narration = `Put character ${value} at (${putX}, ${putY}).`;
          break;
        }
        case '&': {
          const value = readInteger();
          stack.push(value);
          narration = `Read the integer ${value}.`;
          break;
        }
        case '~': {
          const hasInput = inputIndex < input.length;
          const value = hasInput ? input.charCodeAt(inputIndex) : 0;
          if (hasInput) inputIndex += 1;
          stack.push(value);
          narration = hasInput
            ? `Read character code ${value}.`
            : 'No input left, pushed 0.';
          break;
        }
        case ';': {
          if (dialect !== '98') {
            narration = 'Semicolon is a no-op in Befunge-93.';
            break;
          }
          const { dx, dy } = direction;
          let x = ip.x;
          let y = ip.y;
          let guard = 0;
          do {
            x = (x + dx + width) % width;
            y = (y + dy + height) % height;
            guard += 1;
          } while (grid[y][x] !== ';' && guard < width * height);
          ip = { x, y };
          narration = 'Comment mode skips to the next semicolon.';
          break;
        }
        case 'q':
          if (dialect === '98') {
            halted = true;
            narration = 'Quit the Befunge-98 program.';
          } else {
            narration = 'q is a no-op in Befunge-93.';
          }
          break;
        case 'j': {
          if (dialect !== '98') {
            narration = 'j is a no-op in Befunge-93.';
            break;
          }
          const amount = pop();
          moves = Math.max(0, 1 + amount);
          narration = `Jump ${amount} cell${Math.abs(amount) === 1 ? '' : 's'} forward.`;
          break;
        }
        case "'": {
          if (dialect !== '98') {
            narration = "A quote is a no-op in Befunge-93.";
            break;
          }
          const { dx, dy } = direction;
          const nextX = (ip.x + dx + width) % width;
          const nextY = (ip.y + dy + height) % height;
          const next = grid[nextY]?.[nextX] ?? ' ';
          stack.push(next.charCodeAt(0));
          moves = 2;
          narration = `Push ${JSON.stringify(next)} as ${next.charCodeAt(0)} and skip that cell.`;
          break;
        }
        case '@':
          halted = true;
          narration = 'Halt.';
          break;
        default:
          narration = `${JSON.stringify(char)} is not a command, so it does nothing.`;
          break;
      }
    }

    lastAction = {
      id: executed,
      char,
      label: char,
      detail: narration,
    };

    if (!halted) {
      ip = {
        x: (ip.x + direction.dx * moves + width) % width,
        y: (ip.y + direction.dy * moves + height) % height,
      };
    }

    pushStep(span, narration, halted ? { isHalted: true } : {});
    executed += 1;

    if (halted) return steps;
  }

  const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
  pushStep(null, message, { isHalted: true, error: message });
  return steps;
}

export function compileBefungeTrace(
  code: string,
  input = '',
  maxSteps = 5000,
): ExecutionStep<BefungeMachineState>[] {
  return compileBefunge(code, input, maxSteps, '93');
}

export function compileBefunge98Trace(
  code: string,
  input = '',
  maxSteps = 5000,
): ExecutionStep<BefungeMachineState>[] {
  return compileBefunge(code, input, maxSteps, '98');
}
