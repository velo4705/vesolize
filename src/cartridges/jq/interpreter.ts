import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

type JqValue = unknown;

type PathSegment =
  | { kind: 'field'; name: string }
  | { kind: 'iterator' }
  | { kind: 'slice'; start: number | null; end: number | null };

type Condition =
  | { kind: 'truthy'; path: PathSegment[] }
  | { kind: 'compare'; path: PathSegment[]; op: string; value: JqValue };

type JqStageExpr =
  | { kind: 'identity' }
  | { kind: 'path'; segments: PathSegment[] }
  | { kind: 'select'; condition: Condition }
  | { kind: 'map'; filter: JqStageExpr[] }
  | { kind: 'length' }
  | { kind: 'keys' };

interface JqStageInternal {
  text: string;
  span: TokenSpan;
  expr: JqStageExpr;
}

export interface JqStageView {
  index: number;
  label: string;
  status: 'pending' | 'active' | 'done';
  inputCount: number;
  outputCount: number;
}

export interface JqAction {
  id: number;
  label: string;
  detail: string;
}

export interface JqMachineState {
  input: JqValue;
  stages: JqStageView[];
  activeStage: number | null;
  stageInputs: JqValue[];
  stageOutputs: JqValue[];
  dropped: JqValue[];
  results: JqValue[];
  lastAction: JqAction | null;
  halted: boolean;
}

class JqParseError extends Error {
  span: TokenSpan;

  constructor(message: string, span: TokenSpan) {
    super(message);
    this.span = span;
  }
}

function splitPipeline(source: string, offset = 0): Array<{ text: string; span: TokenSpan }> {
  const parts: Array<{ text: string; span: TokenSpan }> = [];
  let depth = 0;
  let quote: string | null = null;
  let start = 0;

  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    if (quote) {
      if (char === '\\') index += 1;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (char === '(' || char === '[' || char === '{') depth += 1;
    if (char === ')' || char === ']' || char === '}') depth -= 1;
    if (char === '|' && depth === 0) {
      parts.push({
        text: source.slice(start, index),
        span: { from: offset + start, to: offset + index },
      });
      start = index + 1;
    }
  }

  parts.push({ text: source.slice(start), span: { from: offset + start, to: offset + source.length } });
  return parts
    .map((part) => ({
      text: part.text.trim(),
      span: {
        from: part.span.from + (part.text.length - part.text.trimStart().length),
        to: part.span.to - (part.text.length - part.text.trimEnd().length),
      },
    }))
    .filter((part) => part.text.length > 0);
}

function parsePath(text: string, span: TokenSpan): PathSegment[] {
  const trimmed = text.trim();
  if (!trimmed.startsWith('.')) {
    throw new JqParseError(`A path starts with a dot: ${trimmed}`, span);
  }

  const segments: PathSegment[] = [];
  let index = 1;

  while (index < trimmed.length) {
    if (trimmed[index] === '.') {
      index += 1;
      continue;
    }

    if (trimmed[index] === '[') {
      const close = trimmed.indexOf(']', index);
      if (close === -1) throw new JqParseError('A bracket is missing its ].', span);
      const inner = trimmed.slice(index + 1, close).trim();
      if (inner === '') {
        segments.push({ kind: 'iterator' });
      } else {
        const slice = inner.match(/^(-?\d*)\s*:\s*(-?\d*)$/);
        if (!slice) throw new JqParseError(`Unsupported bracket selector [${inner}].`, span);
        segments.push({
          kind: 'slice',
          start: slice[1] === '' ? null : Number(slice[1]),
          end: slice[2] === '' ? null : Number(slice[2]),
        });
      }
      index = close + 1;
      continue;
    }

    const name = trimmed.slice(index).match(/^[A-Za-z_][A-Za-z0-9_-]*/)?.[0];
    if (!name) throw new JqParseError(`Unexpected "${trimmed[index]}" in the path.`, span);
    segments.push({ kind: 'field', name });
    index += name.length;
  }

  return segments;
}

function parseCondition(text: string, span: TokenSpan): Condition {
  const operator = text.match(/(==|!=|>=|<=|>|<)/);
  if (operator && operator.index !== undefined) {
    const left = text.slice(0, operator.index).trim();
    const right = text.slice(operator.index + operator[0].length).trim();
    let value: JqValue;
    try {
      value = right === 'true' ? true : right === 'false' ? false : right === 'null' ? null : JSON.parse(right);
    } catch {
      throw new JqParseError(`Can't read the comparison value ${right}.`, span);
    }
    return {
      kind: 'compare',
      path: parsePath(left, span),
      op: operator[0],
      value,
    };
  }

  return { kind: 'truthy', path: parsePath(text.trim(), span) };
}

function parseStage(part: { text: string; span: TokenSpan }): JqStageExpr {
  const text = part.text;
  if (text === '.') return { kind: 'identity' };
  if (text === 'length') return { kind: 'length' };
  if (text === 'keys') return { kind: 'keys' };

  if (text.startsWith('select(') && text.endsWith(')')) {
    return {
      kind: 'select',
      condition: parseCondition(text.slice(7, -1), part.span),
    };
  }

  if (text.startsWith('map(') && text.endsWith(')')) {
    const inner = text.slice(4, -1);
    return {
      kind: 'map',
      filter: splitPipeline(inner, part.span.from + 4).map(parseStage),
    };
  }

  if (text.startsWith('.')) {
    return { kind: 'path', segments: parsePath(text, part.span) };
  }

  throw new JqParseError(`Unsupported jq expression "${text}".`, part.span);
}

function parseFilter(source: string): JqStageInternal[] {
  const parts = splitPipeline(source);
  if (parts.length === 0) throw new JqParseError('Add a jq filter.', { from: 0, to: source.length });
  return parts.map((part) => ({
    text: part.text,
    span: part.span,
    expr: parseStage(part),
  }));
}

function applyPath(value: JqValue, segments: PathSegment[]): JqValue[] {
  let values: JqValue[] = [value];

  for (const segment of segments) {
    if (segment.kind === 'field') {
      values = values.map((item) =>
        item !== null && typeof item === 'object' && !Array.isArray(item)
          ? (item as Record<string, JqValue>)[segment.name] ?? null
          : null,
      );
    } else if (segment.kind === 'iterator') {
      values = values.flatMap((item) => {
        if (Array.isArray(item)) return item;
        if (item !== null && typeof item === 'object') return Object.values(item);
        return [];
      });
    } else {
      values = values.map((item) =>
        Array.isArray(item) || typeof item === 'string'
          ? item.slice(segment.start ?? undefined, segment.end ?? undefined)
          : null,
      );
    }
  }

  return values;
}

function jqTruthy(value: JqValue): boolean {
  return value !== null && value !== false;
}

function jqEqual(left: JqValue, right: JqValue): boolean {
  return JSON.stringify(left) === JSON.stringify(right);
}

function conditionValue(condition: Condition, value: JqValue): boolean {
  const pathValue = applyPath(value, condition.path)[0];
  if (condition.kind === 'truthy') return jqTruthy(pathValue);

  const right = condition.value;
  if (condition.op === '==') return jqEqual(pathValue, right);
  if (condition.op === '!=') return !jqEqual(pathValue, right);
  const leftNumber = typeof pathValue === 'number' ? pathValue : Number(pathValue);
  const rightNumber = typeof right === 'number' ? right : Number(right);
  if (!Number.isNaN(leftNumber) && !Number.isNaN(rightNumber)) {
    if (condition.op === '>') return leftNumber > rightNumber;
    if (condition.op === '<') return leftNumber < rightNumber;
    if (condition.op === '>=') return leftNumber >= rightNumber;
    return leftNumber <= rightNumber;
  }
  const leftText = String(pathValue);
  const rightText = String(right);
  if (condition.op === '>') return leftText > rightText;
  if (condition.op === '<') return leftText < rightText;
  if (condition.op === '>=') return leftText >= rightText;
  return leftText <= rightText;
}

function lengthOf(value: JqValue): number {
  if (value === null || value === undefined) return 0;
  if (typeof value === 'string' || Array.isArray(value)) return value.length;
  if (typeof value === 'object') return Object.keys(value as object).length;
  return 0;
}

function keysOf(value: JqValue): JqValue {
  if (Array.isArray(value)) return value.map((_, index) => index);
  if (value !== null && typeof value === 'object') return Object.keys(value).sort();
  return [];
}

function evaluateStage(expr: JqStageExpr, values: JqValue[]): { outputs: JqValue[]; dropped: JqValue[] } {
  const outputs: JqValue[] = [];
  const dropped: JqValue[] = [];

  for (const value of values) {
    if (expr.kind === 'identity') {
      outputs.push(value);
    } else if (expr.kind === 'path') {
      outputs.push(...applyPath(value, expr.segments));
    } else if (expr.kind === 'select') {
      if (conditionValue(expr.condition, value)) outputs.push(value);
      else dropped.push(value);
    } else if (expr.kind === 'map') {
      if (!Array.isArray(value)) {
        throw new Error('map() needs an array input.');
      }
      const mapped: JqValue[] = [];
      for (const item of value) {
        let current: JqValue[] = [item];
        for (const stage of expr.filter) {
          const result = evaluateStage(stage, current);
          current = result.outputs;
        }
        mapped.push(...current);
      }
      outputs.push(mapped);
    } else if (expr.kind === 'length') {
      outputs.push(lengthOf(value));
    } else {
      outputs.push(keysOf(value));
    }
  }

  return { outputs, dropped };
}

function emptyState(input: JqValue = null): JqMachineState {
  return {
    input,
    stages: [],
    activeStage: null,
    stageInputs: [],
    stageOutputs: [],
    dropped: [],
    results: [],
    lastAction: null,
    halted: false,
  };
}

export function compileJqTrace(
  code: string,
  input = '',
  maxSteps = 5000,
): ExecutionStep<JqMachineState>[] {
  const limit = Math.max(1, maxSteps);
  let parsedInput: JqValue;
  try {
    parsedInput = input.trim() ? JSON.parse(input) : null;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Invalid JSON input.';
    return [
      {
        stepIndex: 0,
        activeSpan: null,
        narration: `I can't read the JSON input: ${message}`,
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: message,
      },
    ];
  }

  let filter: JqStageInternal[];
  try {
    filter = parseFilter(code);
  } catch (error) {
    const jqError =
      error instanceof JqParseError
        ? error
        : new JqParseError('Could not parse the filter.', { from: 0, to: code.length });
    return [
      {
        stepIndex: 0,
        activeSpan: jqError.span,
        narration: `I can't run this filter: ${jqError.message}`,
        output: '',
        machineState: emptyState(parsedInput),
        isHalted: true,
        error: jqError.message,
      },
    ];
  }

  let stages: JqStageView[] = filter.map((stage, index) => ({
    index,
    label: stage.text,
    status: 'pending',
    inputCount: 0,
    outputCount: 0,
  }));
  let activeStage: number | null = null;
  let stageInputs: JqValue[] = [parsedInput];
  let stageOutputs: JqValue[] = [];
  let dropped: JqValue[] = [];
  let results: JqValue[] = [parsedInput];
  let lastAction: JqAction | null = null;
  let halted = false;
  let output = '';
  let executed = 0;

  const snapshot = (): JqMachineState => ({
    input: parsedInput,
    stages: stages.map((stage) => ({ ...stage })),
    activeStage,
    stageInputs: [...stageInputs],
    stageOutputs: [...stageOutputs],
    dropped: [...dropped],
    results: [...results],
    lastAction,
    halted,
  });

  const steps: ExecutionStep<JqMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration: 'The JSON input is loaded. Each pipe stage receives the previous stage output.',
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

  for (let index = 0; index < filter.length; index += 1) {
    if (executed >= limit) break;
    const stage = filter[index];
    stageInputs = results;
    stages = stages.map((view) =>
      view.index === index ? { ...view, status: 'active' } : view,
    );
    activeStage = index;

    try {
      const result = evaluateStage(stage.expr, stageInputs);
      stageOutputs = result.outputs;
      dropped = result.dropped;
      results = result.outputs;
      stages = stages.map((view) =>
        view.index === index
          ? {
              ...view,
              status: 'done',
              inputCount: stageInputs.length,
              outputCount: results.length,
            }
          : view,
      );

      lastAction = {
        id: executed,
        label: stage.text,
        detail: `${stageInputs.length} in, ${results.length} out${dropped.length ? `, ${dropped.length} filtered` : ''}.`,
      };
      pushStep(stage.span, lastAction.detail);
      executed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Stage failed.';
      pushStep(stage.span, message, { isHalted: true, error: message });
      return steps;
    }
  }

  if (executed >= limit) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true, error: message });
    return steps;
  }

  activeStage = null;
  halted = true;
  output +=
    results.length === 0
      ? '(no results)\n'
      : results.map((value) => JSON.stringify(value)).join('\n') + '\n';
  lastAction = {
    id: executed,
    label: 'done',
    detail: `${results.length} result${results.length === 1 ? '' : 's'} after ${filter.length} stage${filter.length === 1 ? '' : 's'}.`,
  };
  pushStep(null, lastAction.detail, { isHalted: true });

  return steps;
}
