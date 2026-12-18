import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

type PrimitiveName = 'In' | 'Succ' | 'Out';

type GrassValue =
  | number
  | { kind: 'primitive'; name: PrimitiveName }
  | {
      kind: 'closure';
      arity: number;
      body: number[];
      env: GrassValue[];
      label: string;
    };

export interface GrassFrame {
  label: string;
  arity: number;
  envSize: number;
  active: boolean;
}

export interface GrassEnvironmentEntry {
  index: number;
  value: string;
}

export interface GrassAction {
  id: number;
  label: string;
  detail: string;
}

export interface GrassMachineState {
  frames: GrassFrame[];
  environment: GrassEnvironmentEntry[];
  currentIndex: number | null;
  lastAction: GrassAction | null;
  halted: boolean;
}

interface GrassChunk {
  kind: 'define' | 'apply';
  arity: number;
  groups: number[];
  span: TokenSpan;
}

class GrassStepLimit extends Error {}
class GrassRuntimeError extends Error {}

function filterSource(code: string): { text: string; spans: TokenSpan[] } {
  let text = '';
  const spans: TokenSpan[] = [];
  for (let index = 0; index < code.length; index += 1) {
    const char = code[index] === 'ｗ' ? 'w' : code[index] === 'Ｗ' ? 'W' : code[index] === 'ｖ' ? 'v' : code[index];
    if (char === 'w' || char === 'W' || char === 'v') {
      text += char;
      spans.push({ from: index, to: index + 1 });
    }
  }
  return { text, spans };
}

function parseGroups(body: string): number[] {
  const groups: number[] = [];
  let index = 0;
  while (index < body.length) {
    if (body[index] !== 'W') {
      throw new GrassRuntimeError(`Expected W at ${index}, found ${body[index]}.`);
    }
    index += 1;
    const start = index;
    while (body[index] === 'w') index += 1;
    const count = index - start;
    if (count < 2) {
      throw new GrassRuntimeError('Each W group needs at least two w characters.');
    }
    groups.push(count - 2);
  }
  return groups;
}

function parseChunks(code: string): { chunks?: GrassChunk[]; error?: string; span?: TokenSpan } {
  const { text, spans } = filterSource(code);
  if (!text) return { error: 'No w, W, or v characters found.' };

  const chunks: GrassChunk[] = [];
  let start = 0;
  for (let index = 0; index <= text.length; index += 1) {
    if (index < text.length && text[index] !== 'v') continue;
    if (index > start) {
      const chunkText = text.slice(start, index);
      const span = { from: spans[start].from, to: spans[index - 1].to };
      if (chunkText.startsWith('w')) {
        const leading = chunkText.match(/^w+/)?.[0].length ?? 0;
        try {
          chunks.push({
            kind: 'define',
            arity: leading,
            groups: parseGroups(chunkText.slice(leading)),
            span,
          });
        } catch (error) {
          return {
            error: error instanceof Error ? error.message : 'Could not parse the function.',
            span,
          };
        }
      } else if (chunkText.startsWith('W')) {
        try {
          chunks.push({ kind: 'apply', arity: 0, groups: parseGroups(chunkText), span });
        } catch (error) {
          return {
            error: error instanceof Error ? error.message : 'Could not parse the application.',
            span,
          };
        }
      } else {
        return { error: 'A chunk must start with w or W.', span };
      }
    }
    start = index + 1;
  }

  return { chunks };
}

function displayValue(value: GrassValue): string {
  if (typeof value === 'number') return String(value);
  if (value.kind === 'primitive') return value.name;
  return `${value.label}(${value.arity})`;
}

function emptyState(): GrassMachineState {
  return {
    frames: [],
    environment: [],
    currentIndex: null,
    lastAction: null,
    halted: false,
  };
}

export function compileGrassTrace(
  code: string,
  input = '',
  maxSteps = 5000,
): ExecutionStep<GrassMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const parsed = parseChunks(code);

  if (parsed.error || !parsed.chunks) {
    return [
      {
        stepIndex: 0,
        activeSpan: parsed.span ?? null,
        narration: `I can't grow this yet: ${parsed.error ?? 'unknown Grass error'}`,
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  const inPrimitive: GrassValue = { kind: 'primitive', name: 'In' };
  const succPrimitive: GrassValue = { kind: 'primitive', name: 'Succ' };
  const outPrimitive: GrassValue = { kind: 'primitive', name: 'Out' };
  const globalEnv: GrassValue[] = [inPrimitive, 119, succPrimitive, outPrimitive];
  const frames: GrassFrame[] = [];
  let currentEnv: GrassValue[] = globalEnv;
  let currentIndex: number | null = null;
  let lastAction: GrassAction | null = null;
  let halted = false;
  let output = '';
  let executed = 0;
  let inputIndex = 0;
  let functionCount = 0;

  const snapshot = (): GrassMachineState => ({
    frames: frames.map((frame, index) => ({
      ...frame,
      active: index === frames.length - 1,
    })),
    environment: currentEnv.map((value, index) => ({ index, value: displayValue(value) })),
    currentIndex,
    lastAction,
    halted,
  });

  const steps: ExecutionStep<GrassMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'The environment starts with #0 In, #1 the number 119, #2 Succ, and #3 Out. v separates chunks.',
      output,
      machineState: snapshot(),
    },
  ];

  const record = (
    span: TokenSpan,
    detail: string,
    env: GrassValue[],
    index: number | null = null,
  ) => {
    currentEnv = env;
    currentIndex = index;
    lastAction = { id: executed, label: 'grass', detail };
    steps.push({
      stepIndex: steps.length,
      activeSpan: span,
      narration: detail,
      output,
      machineState: snapshot(),
    });
    executed += 1;
    if (executed >= limit) throw new GrassStepLimit();
  };

  const apply = (fn: GrassValue, arg: GrassValue, span: TokenSpan, env: GrassValue[]): GrassValue => {
    if (typeof fn === 'number') {
      record(span, `Apply number ${fn} to ${displayValue(arg)} as an equality test.`, env);
      return typeof arg === 'number' && fn === arg ? 1 : 0;
    }

    if (fn.kind === 'primitive') {
      if (fn.name === 'Out') {
        if (typeof arg !== 'number') throw new GrassRuntimeError('Out needs an integer.');
        output += String.fromCharCode(arg & 255);
        record(span, `Out(${arg}) emits ${JSON.stringify(String.fromCharCode(arg & 255))}.`, env);
        return arg;
      }
      if (fn.name === 'Succ') {
        if (typeof arg !== 'number') throw new GrassRuntimeError('Succ needs an integer.');
        const result = (arg + 1) & 255;
        record(span, `Succ(${arg}) returns ${result}.`, env);
        return result;
      }
      const result =
        inputIndex < input.length ? input.charCodeAt(inputIndex++) : arg;
      record(span, `In returns ${displayValue(result)}.`, env);
      return result;
    }

    if (fn.arity <= 0) {
      record(span, `Call ${fn.label} with ${displayValue(arg)}.`, env);
      frames.push({ label: fn.label, arity: fn.arity, envSize: fn.env.length, active: true });
      const result = evaluateGroups(fn.body, [arg, ...fn.env], span);
      frames.pop();
      return result;
    }

    record(
      span,
      `${fn.label} needs ${fn.arity} arguments, so capture ${displayValue(arg)} and return a smaller closure.`,
      env,
    );
    return {
      kind: 'closure',
      arity: fn.arity - 1,
      body: fn.body,
      env: [arg, ...fn.env],
      label: fn.label,
    };
  };

  const evaluateGroups = (
    groups: number[],
    env: GrassValue[],
    span: TokenSpan,
  ): GrassValue => {
    if (groups.length === 0) return 0;
    const index = groups[0];
    const value = env[index] ?? 0;
    record(span, `Resolve De Bruijn index #${index} to ${displayValue(value)}.`, env, index);

    if (groups.length === 1) return value;

    const argument = evaluateGroups(groups.slice(1), env, span);
    return apply(value, argument, span, env);
  };

  try {
    for (const chunk of parsed.chunks) {
      if (chunk.kind === 'define') {
        functionCount += 1;
        const label = `fn${functionCount}`;
        frames.push({ label, arity: chunk.arity, envSize: globalEnv.length, active: true });
        const closure: GrassValue = {
          kind: 'closure',
          arity: chunk.arity,
          body: chunk.groups,
          env: [...globalEnv],
          label,
        };
        globalEnv.push(closure);
        record(
          chunk.span,
          `Define ${label} with arity ${chunk.arity}. It is now #${globalEnv.length - 1} in the global environment.`,
          globalEnv,
        );
        frames.pop();
      } else {
        frames.push({ label: 'main', arity: 0, envSize: globalEnv.length, active: true });
        evaluateGroups(chunk.groups, globalEnv, chunk.span);
        frames.pop();
      }
    }

    halted = true;
    lastAction = { id: executed, label: 'done', detail: 'The Grass program is complete.' };
    steps.push({
      stepIndex: steps.length,
      activeSpan: null,
      narration: lastAction.detail,
      output,
      machineState: snapshot(),
      isHalted: true,
    });
  } catch (error) {
    if (error instanceof GrassStepLimit) {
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
    } else {
      const message = error instanceof Error ? error.message : 'The Grass machine stopped.';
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
  }

  return steps;
}
