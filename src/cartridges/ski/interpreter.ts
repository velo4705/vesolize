import type { ExecutionStep } from '../../types/cartridge';

export interface SkiNodeView {
  id: number;
  kind: 'app' | 'atom';
  label: string;
  left?: SkiNodeView;
  right?: SkiNodeView;
}

export interface SkiReduction {
  rule: 'I' | 'K' | 'S';
  from: string;
  to: string;
}

export interface SkiAction {
  id: number;
  label: string;
  detail: string;
}

export interface SkiMachineState {
  expression: SkiNodeView;
  redexId: number | null;
  hotIds: number[];
  step: number;
  lastReduction: SkiReduction | null;
  lastAction: SkiAction | null;
  halted: boolean;
}

let nextId = 1;

function atom(label: string): SkiNodeView {
  return { id: nextId++, kind: 'atom', label };
}

function app(left: SkiNodeView, right: SkiNodeView): SkiNodeView {
  return { id: nextId++, kind: 'app', label: '@', left, right };
}

function clone(node: SkiNodeView): SkiNodeView {
  if (node.kind === 'atom') return atom(node.label);
  return app(clone(node.left as SkiNodeView), clone(node.right as SkiNodeView));
}

function format(node: SkiNodeView): string {
  if (node.kind === 'atom') return node.label;
  const left = node.left as SkiNodeView;
  const right = node.right as SkiNodeView;
  const leftText = left.kind === 'app' ? `(${format(left)})` : format(left);
  const rightText = right.kind === 'app' ? `(${format(right)})` : format(right);
  return `${leftText} ${rightText}`;
}

class SkiParseError extends Error {}

class SkiParser {
  private source: string;
  private index = 0;

  constructor(source: string) {
    this.source = source;
  }

  parse(): SkiNodeView {
    const node = this.parseApplication();
    this.skipSpace();
    if (this.index < this.source.length) {
      throw new SkiParseError(`Unexpected "${this.source[this.index]}".`);
    }
    return node;
  }

  private skipSpace() {
    while (this.index < this.source.length && /\s/.test(this.source[this.index])) this.index += 1;
  }

  private parseApplication(): SkiNodeView {
    let node = this.parseAtom();
    while (true) {
      this.skipSpace();
      const char = this.source[this.index];
      if (char === undefined || char === ')') break;
      node = app(node, this.parseAtom());
    }
    return node;
  }

  private parseAtom(): SkiNodeView {
    this.skipSpace();
    const char = this.source[this.index];
    if (char === '(') {
      this.index += 1;
      const node = this.parseApplication();
      this.skipSpace();
      if (this.source[this.index] !== ')') {
        throw new SkiParseError('This group is missing its closing ).');
      }
      this.index += 1;
      return node;
    }
    const match = this.source.slice(this.index).match(/^[A-Za-z0-9_]+/);
    if (!match) throw new SkiParseError('A combinator or constant was expected.');
    this.index += match[0].length;
    return atom(match[0]);
  }
}

function parse(source: string): SkiNodeView {
  return new SkiParser(source).parse();
}

interface Redex {
  node: SkiNodeView;
  rule: 'I' | 'K' | 'S';
  parts: SkiNodeView[];
}

function findRedex(node: SkiNodeView): Redex | null {
  if (node.kind === 'app') {
    const left = node.left as SkiNodeView;
    const right = node.right as SkiNodeView;

    if (left.kind === 'app') {
      const leftLeft = left.left as SkiNodeView;
      const leftRight = left.right as SkiNodeView;
      if (leftLeft.kind === 'app') {
        const innerLeft = leftLeft.left as SkiNodeView;
        const x = leftLeft.right as SkiNodeView;
        if (innerLeft.kind === 'atom' && innerLeft.label === 'S') {
          return { node, rule: 'S', parts: [x, leftRight, right] };
        }
      }
      if (leftLeft.kind === 'atom' && leftLeft.label === 'K') {
        return { node, rule: 'K', parts: [leftRight, right] };
      }
    }

    if (left.kind === 'atom' && left.label === 'I') {
      return { node, rule: 'I', parts: [right] };
    }

    return findRedex(left) ?? findRedex(right);
  }
  return null;
}

function replaceById(node: SkiNodeView, target: number, replacement: SkiNodeView): SkiNodeView {
  if (node.id === target) return replacement;
  if (node.kind === 'atom') return node;
  return {
    ...node,
    left: replaceById(node.left as SkiNodeView, target, replacement),
    right: replaceById(node.right as SkiNodeView, target, replacement),
  };
}

function emptyState(): SkiMachineState {
  return {
    expression: atom('I'),
    redexId: null,
    hotIds: [],
    step: 0,
    lastReduction: null,
    lastAction: null,
    halted: false,
  };
}

export function compileSkiTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<SkiMachineState>[] {
  const limit = Math.max(1, maxSteps);
  let expression: SkiNodeView;
  try {
    expression = parse(code);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not parse the expression.';
    return [
      {
        stepIndex: 0,
        activeSpan: null,
        narration: `I can't run this yet: ${message}`,
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: message,
      },
    ];
  }

  let redex = findRedex(expression);
  let step = 0;
  let hotIds: number[] = [];
  let lastReduction: SkiReduction | null = null;
  let lastAction: SkiAction | null = null;
  let halted = redex === null;

  const snapshot = (): SkiMachineState => ({
    expression,
    redexId: redex?.node.id ?? null,
    hotIds: [...hotIds],
    step,
    lastReduction: lastReduction ? { ...lastReduction } : null,
    lastAction,
    halted,
  });

  const steps: ExecutionStep<SkiMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration: halted
        ? 'The expression is already irreducible.'
        : `The leftmost redex is ${format(redex?.node as SkiNodeView)}.`,
      output: '',
      machineState: snapshot(),
      isHalted: halted,
    },
  ];

  if (halted) return steps;

  while (redex && step < limit) {
    const from = format(expression);
    const { node, rule, parts } = redex;
    let reduced: SkiNodeView;

    if (rule === 'I') {
      reduced = parts[0];
      hotIds = [reduced.id];
    } else if (rule === 'K') {
      reduced = parts[0];
      hotIds = [reduced.id];
    } else {
      const x = clone(parts[0]);
      const y = clone(parts[1]);
      const z = clone(parts[2]);
      const left = app(x, z);
      const right = app(y, z);
      reduced = app(left, right);
      hotIds = [reduced.id, left.id, right.id];
    }

    expression = replaceById(expression, node.id, reduced);
    step += 1;
    redex = findRedex(expression);
    const to = format(expression);
    lastReduction = { rule, from, to };
    lastAction = {
      id: step,
      label: `${rule} reduction`,
      detail: `${from} → ${to}.`,
    };
    halted = redex === null;
    steps.push({
      stepIndex: steps.length,
      activeSpan: null,
      narration: lastAction.detail,
      output: '',
      machineState: snapshot(),
    });
  }

  if (step >= limit && redex) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    steps.push({
      stepIndex: steps.length,
      activeSpan: null,
      narration: message,
      output: '',
      machineState: snapshot(),
      isHalted: true,
      error: message,
    });
    return steps;
  }

  halted = true;
  lastAction = { id: step, label: 'normal form', detail: format(expression) };
  steps.push({
    stepIndex: steps.length,
    activeSpan: null,
    narration: `Normal form: ${lastAction.detail}.`,
    output: '',
    machineState: snapshot(),
    isHalted: true,
  });

  return steps;
}
