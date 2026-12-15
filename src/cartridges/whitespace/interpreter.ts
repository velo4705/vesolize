import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export type WhitespaceKind =
  | 'push'
  | 'dup'
  | 'swap'
  | 'discard'
  | 'add'
  | 'sub'
  | 'mul'
  | 'div'
  | 'mod'
  | 'store'
  | 'retrieve'
  | 'mark'
  | 'call'
  | 'jump'
  | 'jump-zero'
  | 'jump-negative'
  | 'return'
  | 'end'
  | 'print-char'
  | 'print-number'
  | 'read-char'
  | 'read-number';

export interface WhitespaceInstruction {
  kind: WhitespaceKind;
  span: TokenSpan;
  value?: number;
  label?: string;
}

export interface WhitespaceAction {
  id: number;
  kind: WhitespaceKind;
  label: string;
  detail: string;
}

export interface WhitespaceMachineState {
  stack: number[];
  heap: Array<[number, number]>;
  pc: number;
  callStack: number[];
  inputIndex: number;
  inputLength: number;
  halted: boolean;
  lastAction: WhitespaceAction | null;
}

class WsParseError extends Error {
  span: TokenSpan;

  constructor(message: string, span: TokenSpan) {
    super(message);
    this.span = span;
  }
}

export function displayWhitespace(source: string): string {
  return source
    .replaceAll(' ', '[SPC]')
    .replaceAll('\t', '[TAB]')
    .replaceAll('\n', '[LF]\n');
}

export function labelText(label: string): string {
  return label
    .split('')
    .map((char) => (char === ' ' ? 'S' : 'T'))
    .join('');
}

function parseWhitespace(source: string): {
  instructions: WhitespaceInstruction[];
  error?: string;
  span?: TokenSpan;
} {
  const instructions: WhitespaceInstruction[] = [];
  let index = 0;

  const readWs = (): string => {
    while (index < source.length && ![' ', '\t', '\n'].includes(source[index])) index += 1;
    if (index >= source.length) {
      throw new WsParseError('The program ends in the middle of an instruction.', {
        from: 0,
        to: source.length,
      });
    }
    const char = source[index];
    index += 1;
    return char;
  };

  const readNumber = (): number => {
    const sign = readWs();
    if (sign !== ' ' && sign !== '\t') {
      throw new WsParseError('A number starts with a space or tab sign.', {
        from: index - 1,
        to: index,
      });
    }
    let binary = '';
    while (true) {
      const char = readWs();
      if (char === '\n') break;
      binary += char === ' ' ? '0' : '1';
    }
    const magnitude = binary ? Number.parseInt(binary, 2) : 0;
    return sign === '\t' ? -magnitude : magnitude;
  };

  const readLabel = (): string => {
    let label = '';
    while (true) {
      const char = readWs();
      if (char === '\n') break;
      label += char;
    }
    return label;
  };

  try {
    while (index < source.length) {
      while (index < source.length && ![' ', '\t', '\n'].includes(source[index])) index += 1;
      if (index >= source.length) break;
      const start = index;
      const first = readWs();

      if (first === ' ') {
        const second = readWs();
        if (second === ' ') {
          instructions.push({ kind: 'push', value: readNumber(), span: { from: start, to: index } });
        } else if (second === '\n') {
          const third = readWs();
          if (third === ' ') instructions.push({ kind: 'dup', span: { from: start, to: index } });
          else if (third === '\t') instructions.push({ kind: 'swap', span: { from: start, to: index } });
          else instructions.push({ kind: 'discard', span: { from: start, to: index } });
        } else {
          throw new WsParseError('Unsupported stack instruction.', { from: start, to: index });
        }
      } else if (first === '\t') {
        const second = readWs();
        if (second === ' ') {
          const third = readWs();
          const fourth = readWs();
          const kind: WhitespaceKind | null =
            third === ' '
              ? fourth === ' '
                ? 'add'
                : fourth === '\t'
                  ? 'sub'
                  : fourth === '\n'
                    ? 'mul'
                    : null
              : third === '\t'
                ? fourth === ' '
                  ? 'div'
                  : fourth === '\t'
                    ? 'mod'
                    : null
                : null;
          if (!kind) {
            throw new WsParseError('Unsupported arithmetic instruction.', {
              from: start,
              to: index,
            });
          }
          instructions.push({ kind, span: { from: start, to: index } });
        } else if (second === '\t') {
          const third = readWs();
          if (third === ' ') instructions.push({ kind: 'store', span: { from: start, to: index } });
          else if (third === '\t') {
            instructions.push({ kind: 'retrieve', span: { from: start, to: index } });
          } else {
            throw new WsParseError('Unsupported heap instruction.', { from: start, to: index });
          }
        } else {
          const third = readWs();
          const fourth = readWs();
          if (third === ' ' && fourth === ' ') {
            instructions.push({ kind: 'print-char', span: { from: start, to: index } });
          } else if (third === ' ' && fourth === '\t') {
            instructions.push({ kind: 'print-number', span: { from: start, to: index } });
          } else if (third === '\t' && fourth === ' ') {
            instructions.push({ kind: 'read-char', span: { from: start, to: index } });
          } else if (third === '\t' && fourth === '\t') {
            instructions.push({ kind: 'read-number', span: { from: start, to: index } });
          } else {
            throw new WsParseError('Unsupported I/O instruction.', { from: start, to: index });
          }
        }
      } else {
        const second = readWs();
        if (second === ' ') {
          const third = readWs();
          if (third === ' ') {
            instructions.push({ kind: 'mark', label: readLabel(), span: { from: start, to: index } });
          } else if (third === '\t') {
            instructions.push({ kind: 'call', label: readLabel(), span: { from: start, to: index } });
          } else {
            instructions.push({ kind: 'jump', label: readLabel(), span: { from: start, to: index } });
          }
        } else if (second === '\t') {
          const third = readWs();
          if (third === '\n') {
            instructions.push({ kind: 'return', span: { from: start, to: index } });
          } else {
            instructions.push({
              kind: third === ' ' ? 'jump-zero' : 'jump-negative',
              label: readLabel(),
              span: { from: start, to: index },
            });
          }
        } else {
          const third = readWs();
          if (third !== '\n') {
            throw new WsParseError('Unsupported flow instruction.', { from: start, to: index });
          }
          instructions.push({ kind: 'end', span: { from: start, to: index } });
        }
      }
    }
  } catch (error) {
    if (error instanceof WsParseError) {
      return { instructions, error: error.message, span: error.span };
    }
    return { instructions, error: 'The program could not be parsed.', span: { from: 0, to: 0 } };
  }

  return { instructions };
}

function emptyState(inputLength: number): WhitespaceMachineState {
  return {
    stack: [],
    heap: [],
    pc: 0,
    callStack: [],
    inputIndex: 0,
    inputLength,
    halted: false,
    lastAction: null,
  };
}

export function compileWhitespaceTrace(
  code: string,
  input = '',
  maxSteps = 5000,
): ExecutionStep<WhitespaceMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const parsed = parseWhitespace(code);

  if (parsed.error) {
    return [
      {
        stepIndex: 0,
        activeSpan: parsed.span ?? null,
        narration: `I can't run this yet: ${parsed.error}`,
        output: '',
        machineState: emptyState(input.length),
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  const instructions = parsed.instructions;
  const labels = new Map<string, number>();
  instructions.forEach((instruction, index) => {
    if (instruction.kind === 'mark' && instruction.label !== undefined) {
      labels.set(instruction.label, index);
    }
  });

  const stack: number[] = [];
  const heap = new Map<number, number>();
  const callStack: number[] = [];
  let pc = 0;
  let inputIndex = 0;
  let output = '';
  let lastAction: WhitespaceAction | null = null;
  let halted = false;
  let executed = 0;

  const snapshot = (): WhitespaceMachineState => ({
    stack: [...stack],
    heap: Array.from(heap.entries()).sort((left, right) => left[0] - right[0]),
    pc,
    callStack: [...callStack],
    inputIndex,
    inputLength: input.length,
    halted,
    lastAction,
  });

  const steps: ExecutionStep<WhitespaceMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'Only spaces, tabs, and line feeds are code here. The stack and heap start empty.',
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

  const pop = (): number | undefined => stack.pop();

  while (pc >= 0 && pc < instructions.length && executed < limit) {
    const instruction = instructions[pc];
    pc += 1;
    let narration = '';
    let error: string | undefined;

    switch (instruction.kind) {
      case 'push':
        stack.push(instruction.value ?? 0);
        narration = `Push ${instruction.value ?? 0} onto the stack.`;
        break;
      case 'dup': {
        const top = stack[stack.length - 1];
        if (top === undefined) error = 'DUP needs one stack item.';
        else {
          stack.push(top);
          narration = `Duplicate ${top}.`;
        }
        break;
      }
      case 'swap': {
        if (stack.length < 2) error = 'SWAP needs two stack items.';
        else {
          const a = pop() as number;
          const b = pop() as number;
          stack.push(a, b);
          narration = `Swap ${b} and ${a}.`;
        }
        break;
      }
      case 'discard': {
        const value = pop();
        if (value === undefined) error = 'DISCARD needs one stack item.';
        else narration = `Discard ${value}.`;
        break;
      }
      case 'add':
      case 'sub':
      case 'mul':
      case 'div':
      case 'mod': {
        if (stack.length < 2) {
          error = `${instruction.kind.toUpperCase()} needs two stack items.`;
          break;
        }
        const b = stack[stack.length - 1];
        const a = stack[stack.length - 2];
        if ((instruction.kind === 'div' || instruction.kind === 'mod') && b === 0) {
          error = 'Division by zero.';
          break;
        }
        stack.splice(-2, 2);
        const result =
          instruction.kind === 'add'
            ? a + b
            : instruction.kind === 'sub'
              ? a - b
              : instruction.kind === 'mul'
                ? a * b
                : instruction.kind === 'div'
                  ? Math.trunc(a / b)
                  : a % b;
        stack.push(result);
        narration = `${a} ${instruction.kind === 'add' ? '+' : instruction.kind === 'sub' ? '-' : instruction.kind === 'mul' ? '*' : instruction.kind === 'div' ? '/' : '%'} ${b} = ${result}.`;
        break;
      }
      case 'store': {
        if (stack.length < 2) error = 'STORE needs an address and a value.';
        else {
          const value = pop() as number;
          const address = pop() as number;
          heap.set(address, value);
          narration = `Store ${value} at heap address ${address}.`;
        }
        break;
      }
      case 'retrieve': {
        const address = pop();
        if (address === undefined) error = 'RETRIEVE needs an address.';
        else {
          const value = heap.get(address) ?? 0;
          stack.push(value);
          narration = `Read heap[${address}] = ${value}.`;
        }
        break;
      }
      case 'mark':
        narration = `Mark label ${labelText(instruction.label ?? '')}.`;
        break;
      case 'call': {
        const target = labels.get(instruction.label ?? '');
        if (target === undefined) error = `Unknown label ${labelText(instruction.label ?? '')}.`;
        else {
          callStack.push(pc);
          pc = target + 1;
          narration = `Call label ${labelText(instruction.label ?? '')}. Return to instruction ${callStack[callStack.length - 1]}.`;
        }
        break;
      }
      case 'jump': {
        const target = labels.get(instruction.label ?? '');
        if (target === undefined) error = `Unknown label ${labelText(instruction.label ?? '')}.`;
        else {
          pc = target + 1;
          narration = `Jump to label ${labelText(instruction.label ?? '')}.`;
        }
        break;
      }
      case 'jump-zero':
      case 'jump-negative': {
        const value = pop();
        if (value === undefined) {
          error = `${instruction.kind === 'jump-zero' ? 'JUMP IF ZERO' : 'JUMP IF NEGATIVE'} needs one stack item.`;
          break;
        }
        const shouldJump =
          instruction.kind === 'jump-zero' ? value === 0 : value < 0;
        if (shouldJump) {
          const target = labels.get(instruction.label ?? '');
          if (target === undefined) error = `Unknown label ${labelText(instruction.label ?? '')}.`;
          else {
            pc = target + 1;
            narration = `Pop ${value}. It is ${instruction.kind === 'jump-zero' ? 'zero' : 'negative'}, so jump to ${labelText(instruction.label ?? '')}.`;
          }
        } else {
          narration = `Pop ${value}. It is not ${instruction.kind === 'jump-zero' ? 'zero' : 'negative'}, so continue.`;
        }
        break;
      }
      case 'return': {
        if (callStack.length > 0) {
          pc = callStack.pop() as number;
          narration = `Return to instruction ${pc}.`;
        } else {
          halted = true;
          narration = 'Return with no caller, so end the program.';
        }
        break;
      }
      case 'end': {
        halted = true;
        narration = 'End the program.';
        break;
      }
      case 'print-char': {
        const value = pop();
        if (value === undefined) error = 'PRINT CHAR needs one stack item.';
        else {
          output += String.fromCharCode(value);
          narration = `Print the character with code ${value}.`;
        }
        break;
      }
      case 'print-number': {
        const value = pop();
        if (value === undefined) error = 'PRINT NUMBER needs one stack item.';
        else {
          output += `${value}`;
          narration = `Print the number ${value}.`;
        }
        break;
      }
      case 'read-char': {
        const hasInput = inputIndex < input.length;
        const value = hasInput ? input.charCodeAt(inputIndex) : 0;
        if (hasInput) inputIndex += 1;
        stack.push(value);
        narration = hasInput ? `Read character code ${value}.` : 'No input left, push 0.';
        break;
      }
      case 'read-number': {
        while (inputIndex < input.length && /\s/.test(input[inputIndex])) inputIndex += 1;
        const start = inputIndex;
        if (input[inputIndex] === '-' || input[inputIndex] === '+') inputIndex += 1;
        while (inputIndex < input.length && /\d/.test(input[inputIndex])) inputIndex += 1;
        const value = start === inputIndex ? 0 : Number(input.slice(start, inputIndex)) || 0;
        stack.push(value);
        narration = `Read the number ${value}.`;
        break;
      }
      default:
        break;
    }

    lastAction = {
      id: executed,
      kind: instruction.kind,
      label: instruction.kind,
      detail: error ?? narration,
    };

    pushStep(instruction.span, narration, error ? { isHalted: true, error } : halted ? { isHalted: true } : {});
    executed += 1;

    if (error || halted) return steps;
  }

  if (executed >= limit && pc >= 0 && pc < instructions.length) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true, error: message });
    return steps;
  }

  pushStep(null, 'Done. The program ran off the end of its instructions.', {
    isHalted: true,
  });
  return steps;
}
