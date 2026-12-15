import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export const FORTH_BUILTIN_WORDS = [
  '+',
  '-',
  '*',
  '/',
  'MOD',
  'DUP',
  'SWAP',
  'OVER',
  'DROP',
  'ROT',
  '2DUP',
  '2DROP',
  'NEGATE',
  'ABS',
  '<',
  '>',
  '=',
  '0=',
  '0<',
  '.',
  'CR',
  'EMIT',
  'DEPTH',
  'DO',
  'LOOP',
  'I',
] as const;

export interface ForthUserWord {
  name: string;
  body: string;
}

export interface ForthLoopView {
  index: number;
  limit: number;
}

export interface ForthAction {
  id: number;
  label: string;
  detail: string;
  consumed: number;
  produced: number;
}

export interface ForthMachineState {
  dataStack: number[];
  returnStack: number[];
  loops: ForthLoopView[];
  userWords: ForthUserWord[];
  currentWord: string | null;
  callDepth: number;
  lastAction: ForthAction | null;
}

interface ForthToken {
  text: string;
  from: number;
  to: number;
}

type Instruction =
  | { kind: 'push'; value: number; span: TokenSpan; token: string }
  | { kind: 'call'; name: string; span: TokenSpan; token: string }
  | { kind: 'do'; span: TokenSpan; token: string }
  | { kind: 'loop'; span: TokenSpan; token: string; doIp: number }
  | {
      kind: 'define';
      name: string;
      body: Instruction[];
      bodyText: string;
      span: TokenSpan;
      token: string;
    };

interface CompileResult {
  instructions: Instruction[];
  error?: string;
  span?: TokenSpan;
}

interface LoopFrame {
  index: number;
  limit: number;
  doIp: number;
}

interface Frame {
  instructions: Instruction[];
  ip: number;
  name: string;
}

const BINARY_OPS = new Set(['+', '-', '*', '/', 'MOD', '<', '>', '=']);
const UNARY_OPS = new Set(['NEGATE', 'ABS', '0=', '0<']);
const BUILTIN_SET = new Set<string>(FORTH_BUILTIN_WORDS);

function tokenize(source: string): ForthToken[] {
  const tokens: ForthToken[] = [];
  let index = 0;

  while (index < source.length) {
    const char = source[index];

    if (/\s/.test(char)) {
      index += 1;
      continue;
    }

    if (char === '\\') {
      while (index < source.length && source[index] !== '\n') index += 1;
      continue;
    }

    if (char === '(') {
      index += 1;
      while (index < source.length && source[index] !== ')') index += 1;
      if (source[index] === ')') index += 1;
      continue;
    }

    const start = index;
    while (index < source.length && !/\s/.test(source[index])) index += 1;
    tokens.push({ text: source.slice(start, index), from: start, to: index });
  }

  return tokens;
}

function isNumberToken(text: string): boolean {
  return /^-?\d+$/.test(text);
}

function compileSequence(
  tokens: ForthToken[],
  source: string,
  mode: 'main' | 'body',
): CompileResult {
  const instructions: Instruction[] = [];
  const controlStack: number[] = [];

  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    const upper = token.text.toUpperCase();
    const span: TokenSpan = { from: token.from, to: token.to };

    if (token.text === ':') {
      if (mode === 'body') {
        return {
          instructions,
          error: 'A colon definition cannot start inside another definition.',
          span,
        };
      }

      const nameToken = tokens[index + 1];
      if (!nameToken || nameToken.text === ';') {
        return { instructions, error: 'A definition needs a name after the colon.', span };
      }

      let end = index + 2;
      while (end < tokens.length && tokens[end].text !== ';') end += 1;

      if (end >= tokens.length) {
        return {
          instructions,
          error: `The definition of ${nameToken.text.toUpperCase()} is missing its closing semicolon.`,
          span,
        };
      }

      const bodyTokens = tokens.slice(index + 2, end);
      const bodyResult = compileSequence(bodyTokens, source, 'body');
      if (bodyResult.error) return bodyResult;

      instructions.push({
        kind: 'define',
        name: nameToken.text.toUpperCase(),
        body: bodyResult.instructions,
        bodyText: source.slice(nameToken.to, tokens[end].from).trim(),
        span: { from: token.from, to: tokens[end].to },
        token: token.text,
      });

      index = end;
      continue;
    }

    if (token.text === ';') {
      return { instructions, error: 'Unexpected semicolon.', span };
    }

    if (upper === 'DO') {
      controlStack.push(instructions.length);
      instructions.push({ kind: 'do', span, token: token.text });
      continue;
    }

    if (upper === 'LOOP') {
      const doIp = controlStack.pop();
      if (doIp === undefined) {
        return { instructions, error: 'LOOP has no matching DO.', span };
      }
      instructions.push({ kind: 'loop', span, token: token.text, doIp });
      continue;
    }

    if (isNumberToken(token.text)) {
      instructions.push({
        kind: 'push',
        value: Number(token.text),
        span,
        token: token.text,
      });
      continue;
    }

    instructions.push({
      kind: 'call',
      name: upper,
      span,
      token: token.text,
    });
  }

  if (controlStack.length > 0) {
    const doIndex = controlStack[controlStack.length - 1];
    const doInstruction = instructions[doIndex];
    return {
      instructions,
      error: 'DO is missing its matching LOOP.',
      span: doInstruction?.span,
    };
  }

  return { instructions };
}

function emptyState(): ForthMachineState {
  return {
    dataStack: [],
    returnStack: [],
    loops: [],
    userWords: [],
    currentWord: null,
    callDepth: 0,
    lastAction: null,
  };
}

function printNumber(value: number): string {
  return `${value} `;
}

export function compileForthTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<ForthMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const tokens = tokenize(code);
  const compiled = compileSequence(tokens, code, 'main');

  if (compiled.error) {
    return [
      {
        stepIndex: 0,
        activeSpan: compiled.span ?? null,
        narration: `I can't run this yet: ${compiled.error}`,
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: compiled.error,
      },
    ];
  }

  const steps: ExecutionStep<ForthMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'The data stack is empty. Forth reads left to right, so each word sees whatever is on top. Press play or step forward.',
      output: '',
      machineState: emptyState(),
    },
  ];

  const dataStack: number[] = [];
  const loops: LoopFrame[] = [];
  const dictionary = new Map<string, { body: Instruction[]; bodyText: string }>();
  const frames: Frame[] = [{ instructions: compiled.instructions, ip: 0, name: 'main' }];
  let output = '';
  let lastAction: ForthAction | null = null;
  let executed = 0;

  const snapshot = (): ForthMachineState => {
    const currentFrame = frames[frames.length - 1];
    return {
      dataStack: [...dataStack],
      returnStack: loops.flatMap((loop) => [loop.limit, loop.index]),
      loops: loops.map((loop) => ({ index: loop.index, limit: loop.limit })),
      userWords: Array.from(dictionary.entries()).map(([name, word]) => ({
        name,
        body: word.bodyText,
      })),
      currentWord: currentFrame && currentFrame.name !== 'main' ? currentFrame.name : null,
      callDepth: Math.max(0, frames.length - 1),
      lastAction,
    };
  };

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

  const need = (count: number, word: string): string | null => {
    if (dataStack.length >= count) return null;
    return `${word} needs ${count} item${count === 1 ? '' : 's'} on the data stack, but there ${dataStack.length === 1 ? 'is' : 'are'} only ${dataStack.length}.`;
  };

  const runBuiltin = (
    name: string,
  ): { narration: string; error?: string; consumed: number; produced: number } => {
    if (BINARY_OPS.has(name)) {
      const stackError = need(2, name);
      if (stackError) return { narration: stackError, error: stackError, consumed: 0, produced: 0 };

      const b = dataStack[dataStack.length - 1];
      const a = dataStack[dataStack.length - 2];

      if ((name === '/' || name === 'MOD') && b === 0) {
        const error = `Can't divide by zero (${a} ${name} 0).`;
        return { narration: error, error, consumed: 0, produced: 0 };
      }

      let result = 0;
      if (name === '+') result = a + b;
      if (name === '-') result = a - b;
      if (name === '*') result = a * b;
      if (name === '/') result = Math.trunc(a / b);
      if (name === 'MOD') result = a % b;
      if (name === '<') result = a < b ? -1 : 0;
      if (name === '>') result = a > b ? -1 : 0;
      if (name === '=') result = a === b ? -1 : 0;

      dataStack.splice(-2, 2);
      dataStack.push(result);

      const readable =
        name === '<' || name === '>' || name === '='
          ? `${a} ${name} ${b} is ${result === -1 ? 'true' : 'false'} (${result}).`
          : `${a} ${name} ${b} = ${result}.`;

      return { narration: readable, consumed: 2, produced: 1 };
    }

    if (UNARY_OPS.has(name)) {
      const stackError = need(1, name);
      if (stackError) return { narration: stackError, error: stackError, consumed: 0, produced: 0 };

      const value = dataStack.pop() as number;
      let result = value;
      if (name === 'NEGATE') result = -value;
      if (name === 'ABS') result = Math.abs(value);
      if (name === '0=') result = value === 0 ? -1 : 0;
      if (name === '0<') result = value < 0 ? -1 : 0;
      dataStack.push(result);

      return {
        narration: `${name} turns ${value} into ${result}.`,
        consumed: 1,
        produced: 1,
      };
    }

    switch (name) {
      case 'DUP': {
        const stackError = need(1, name);
        if (stackError) return { narration: stackError, error: stackError, consumed: 0, produced: 0 };
        const value = dataStack[dataStack.length - 1];
        dataStack.push(value);
        return { narration: `DUP copies the top item (${value}).`, consumed: 1, produced: 2 };
      }
      case 'DROP': {
        const stackError = need(1, name);
        if (stackError) return { narration: stackError, error: stackError, consumed: 0, produced: 0 };
        const value = dataStack.pop() as number;
        return { narration: `DROP discards ${value}.`, consumed: 1, produced: 0 };
      }
      case 'SWAP': {
        const stackError = need(2, name);
        if (stackError) return { narration: stackError, error: stackError, consumed: 0, produced: 0 };
        const top = dataStack[dataStack.length - 1];
        const next = dataStack[dataStack.length - 2];
        dataStack[dataStack.length - 1] = next;
        dataStack[dataStack.length - 2] = top;
        return {
          narration: `SWAP exchanges ${next} and ${top}.`,
          consumed: 2,
          produced: 2,
        };
      }
      case 'OVER': {
        const stackError = need(2, name);
        if (stackError) return { narration: stackError, error: stackError, consumed: 0, produced: 0 };
        const value = dataStack[dataStack.length - 2];
        dataStack.push(value);
        return {
          narration: `OVER copies the second item (${value}) to the top.`,
          consumed: 0,
          produced: 1,
        };
      }
      case 'ROT': {
        const stackError = need(3, name);
        if (stackError) return { narration: stackError, error: stackError, consumed: 0, produced: 0 };
        const c = dataStack.pop() as number;
        const b = dataStack.pop() as number;
        const a = dataStack.pop() as number;
        dataStack.push(b, c, a);
        return {
          narration: `ROT moves ${a} from third place to the top.`,
          consumed: 3,
          produced: 3,
        };
      }
      case '2DUP': {
        const stackError = need(2, name);
        if (stackError) return { narration: stackError, error: stackError, consumed: 0, produced: 0 };
        const a = dataStack[dataStack.length - 2];
        const b = dataStack[dataStack.length - 1];
        dataStack.push(a, b);
        return {
          narration: `2DUP copies ${a} and ${b}.`,
          consumed: 2,
          produced: 4,
        };
      }
      case '2DROP': {
        const stackError = need(2, name);
        if (stackError) return { narration: stackError, error: stackError, consumed: 0, produced: 0 };
        dataStack.splice(-2, 2);
        return { narration: '2DROP discards the top two items.', consumed: 2, produced: 0 };
      }
      case '.': {
        const stackError = need(1, name);
        if (stackError) return { narration: stackError, error: stackError, consumed: 0, produced: 0 };
        const value = dataStack.pop() as number;
        output += printNumber(value);
        return { narration: `Print ${value} to the output.`, consumed: 1, produced: 0 };
      }
      case 'CR': {
        output += '\n';
        return { narration: 'Print a newline.', consumed: 0, produced: 0 };
      }
      case 'EMIT': {
        const stackError = need(1, name);
        if (stackError) return { narration: stackError, error: stackError, consumed: 0, produced: 0 };
        const value = dataStack.pop() as number;
        output += String.fromCharCode(value & 255);
        return {
          narration: `EMIT prints the character with code ${value & 255}.`,
          consumed: 1,
          produced: 0,
        };
      }
      case 'DEPTH': {
        dataStack.push(dataStack.length);
        return {
          narration: `DEPTH pushes the current stack depth (${dataStack.length - 1}).`,
          consumed: 0,
          produced: 1,
        };
      }
      case 'I': {
        const loop = loops[loops.length - 1];
        if (!loop) {
          const error = 'I only works inside a DO ... LOOP.';
          return { narration: error, error, consumed: 0, produced: 0 };
        }
        dataStack.push(loop.index);
        return {
          narration: `I pushes the current loop index (${loop.index}) onto the data stack.`,
          consumed: 0,
          produced: 1,
        };
      }
      default: {
        const error = `I don't know the word ${name}.`;
        return { narration: error, error, consumed: 0, produced: 0 };
      }
    }
  };

  while (frames.length > 0 && executed < limit) {
    const frame = frames[frames.length - 1];

    if (frame.ip >= frame.instructions.length) {
      if (frames.length === 1) break;
      frames.pop();
      continue;
    }

    const instructionIp = frame.ip;
    const instruction = frame.instructions[instructionIp];
    frame.ip += 1;

    let narration = '';
    let error: string | undefined;
    let consumed = 0;
    let produced = 0;
    let actionLabel = instruction.token;

    switch (instruction.kind) {
      case 'push': {
        dataStack.push(instruction.value);
        narration = `Push ${instruction.value} onto the data stack.`;
        produced = 1;
        break;
      }
      case 'define': {
        dictionary.set(instruction.name, {
          body: instruction.body,
          bodyText: instruction.bodyText,
        });
        narration = `Define ${instruction.name} as ${instruction.bodyText || 'an empty word'}. It is now in the dictionary.`;
        actionLabel = ':';
        break;
      }
      case 'do': {
        const stackError = need(2, 'DO');
        if (stackError) {
          error = stackError;
          narration = stackError;
          break;
        }
        const start = dataStack.pop() as number;
        const loopLimit = dataStack.pop() as number;
        loops.push({ index: start, limit: loopLimit, doIp: instructionIp });
        narration = `DO starts a counted loop with i = ${start} and limit ${loopLimit}. It stores ${loopLimit} and ${start} on the return stack.`;
        consumed = 2;
        break;
      }
      case 'loop': {
        const loop = loops[loops.length - 1];
        if (!loop) {
          error = 'LOOP has no active DO loop.';
          narration = error;
          break;
        }
        loop.index += 1;
        if (loop.index < loop.limit) {
          frame.ip = instruction.doIp + 1;
          narration = `LOOP increments i to ${loop.index}. Since ${loop.index} < ${loop.limit}, jump back to the loop body.`;
        } else {
          loops.pop();
          narration = `LOOP increments i to ${loop.index}. The limit ${loop.limit} is reached, so leave the loop.`;
        }
        break;
      }
      case 'call': {
        const userWord = dictionary.get(instruction.name);
        if (userWord) {
          frames.push({
            instructions: userWord.body,
            ip: 0,
            name: instruction.name,
          });
          narration = `Call ${instruction.name}. Its body is ${userWord.bodyText || 'empty'}.`;
        } else if (BUILTIN_SET.has(instruction.name)) {
          const result = runBuiltin(instruction.name);
          narration = result.narration;
          error = result.error;
          consumed = result.consumed;
          produced = result.produced;
        } else {
          error = `I don't know the word ${instruction.name}. Define it with : ${instruction.name} ... ; or check the spelling.`;
          narration = error;
        }
        break;
      }
      default:
        break;
    }

    lastAction = {
      id: executed,
      label: actionLabel,
      detail: error ?? narration,
      consumed,
      produced,
    };

    pushStep(instruction.span, narration, error ? { isHalted: true, error } : {});
    executed += 1;

    if (error) return steps;
  }

  if (executed >= limit && frames.length > 0) {
    const frame = frames[frames.length - 1];
    const span = frame.instructions[frame.ip]?.span ?? null;
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(span, message, { isHalted: true, error: message });
    return steps;
  }

  pushStep(
    null,
    `Done. The data stack ${dataStack.length === 0 ? 'is empty' : `holds ${dataStack.length} item${dataStack.length === 1 ? '' : 's'}`}.`,
    { isHalted: true },
  );

  return steps;
}
