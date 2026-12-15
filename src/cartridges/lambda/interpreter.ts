import type { ExecutionStep } from '../../types/cartridge';

let nextId = 1;

export type LamExpr =
  | { kind: 'var'; name: string; id: number }
  | { kind: 'lambda'; param: string; body: LamExpr; id: number }
  | { kind: 'apply'; fn: LamExpr; arg: LamExpr; id: number };

export interface AlphaRename {
  from: string;
  to: string;
}

export interface LambdaReduction {
  from: string;
  to: string;
  redex: string;
  parameter: string;
  argument: string;
  alphaRenames: AlphaRename[];
}

export interface LambdaAction {
  id: number;
  label: string;
  detail: string;
}

export interface LambdaMachineState {
  expression: LamExpr;
  redexId: number | null;
  step: number;
  lastReduction: LambdaReduction | null;
  normalForm: boolean;
  lastAction: LambdaAction | null;
  halted: boolean;
}

const varNode = (name: string): LamExpr => ({ kind: 'var', name, id: nextId++ });
const lam = (param: string, body: LamExpr): LamExpr => ({
  kind: 'lambda',
  param,
  body,
  id: nextId++,
});
const app = (fn: LamExpr, arg: LamExpr): LamExpr => ({
  kind: 'apply',
  fn,
  arg,
  id: nextId++,
});

function format(expr: LamExpr, precedence = 0): string {
  if (expr.kind === 'var') return expr.name;
  if (expr.kind === 'lambda') {
    const text = `λ${expr.param}. ${format(expr.body)}`;
    return precedence > 0 ? `(${text})` : text;
  }
  const fn = format(expr.fn, 1);
  const arg = format(expr.arg, 2);
  const text = `${fn} ${arg}`;
  return precedence > 1 ? `(${text})` : text;
}

function freeVars(expr: LamExpr, into = new Set<string>()): Set<string> {
  if (expr.kind === 'var') {
    into.add(expr.name);
  } else if (expr.kind === 'lambda') {
    const inner = freeVars(expr.body);
    inner.delete(expr.param);
    for (const name of inner) into.add(name);
  } else {
    freeVars(expr.fn, into);
    freeVars(expr.arg, into);
  }
  return into;
}

function allNames(expr: LamExpr, into = new Set<string>()): Set<string> {
  if (expr.kind === 'var') {
    into.add(expr.name);
  } else if (expr.kind === 'lambda') {
    into.add(expr.param);
    allNames(expr.body, into);
  } else {
    allNames(expr.fn, into);
    allNames(expr.arg, into);
  }
  return into;
}

function clone(expr: LamExpr): LamExpr {
  if (expr.kind === 'var') return varNode(expr.name);
  if (expr.kind === 'lambda') return lam(expr.param, clone(expr.body));
  return app(clone(expr.fn), clone(expr.arg));
}

function freshName(base: string, used: Set<string>): string {
  let index = 1;
  while (used.has(`${base}${index}`)) index += 1;
  return `${base}${index}`;
}

function renameBound(expr: LamExpr, from: string, to: string): LamExpr {
  if (expr.kind === 'var') return expr.name === from ? varNode(to) : expr;
  if (expr.kind === 'lambda') {
    if (expr.param === from) return expr;
    return lam(expr.param, renameBound(expr.body, from, to));
  }
  return app(renameBound(expr.fn, from, to), renameBound(expr.arg, from, to));
}

function substitute(
  expr: LamExpr,
  parameter: string,
  replacement: LamExpr,
  alphaRenames: AlphaRename[],
): LamExpr {
  if (expr.kind === 'var') {
    return expr.name === parameter ? clone(replacement) : expr;
  }

  if (expr.kind === 'lambda') {
    if (expr.param === parameter) return expr;

    if (freeVars(replacement).has(expr.param)) {
      const used = allNames(expr.body);
      for (const name of allNames(replacement)) used.add(name);
      const fresh = freshName(expr.param, used);
      alphaRenames.push({ from: expr.param, to: fresh });
      const renamed = renameBound(expr.body, expr.param, fresh);
      return lam(fresh, substitute(renamed, parameter, replacement, alphaRenames));
    }

    return lam(expr.param, substitute(expr.body, parameter, replacement, alphaRenames));
  }

  return app(
    substitute(expr.fn, parameter, replacement, alphaRenames),
    substitute(expr.arg, parameter, replacement, alphaRenames),
  );
}

function findRedex(expr: LamExpr): LamExpr | null {
  if (expr.kind === 'apply') {
    if (expr.fn.kind === 'lambda') return expr;
    return findRedex(expr.fn) ?? findRedex(expr.arg);
  }
  if (expr.kind === 'lambda') return findRedex(expr.body);
  return null;
}

function replaceById(expr: LamExpr, targetId: number, replacement: LamExpr): LamExpr {
  if (expr.id === targetId) return replacement;
  if (expr.kind === 'lambda') return lam(expr.param, replaceById(expr.body, targetId, replacement));
  if (expr.kind === 'apply') {
    return app(
      replaceById(expr.fn, targetId, replacement),
      replaceById(expr.arg, targetId, replacement),
    );
  }
  return expr;
}

class LambdaParseError extends Error {
  position: number;

  constructor(message: string, position: number) {
    super(message);
    this.position = position;
  }
}

class LambdaParser {
  private source: string;
  private index = 0;

  constructor(source: string) {
    this.source = source;
  }

  parse(): LamExpr {
    const expr = this.parseExpression();
    this.skipSpace();
    if (this.index < this.source.length) {
      throw new LambdaParseError(`Unexpected "${this.source[this.index]}".`, this.index);
    }
    return expr;
  }

  private skipSpace() {
    while (this.index < this.source.length && /\s/.test(this.source[this.index])) this.index += 1;
  }

  private parseExpression(): LamExpr {
    this.skipSpace();
    const char = this.source[this.index];

    if (char === '\\' || char === 'λ') {
      this.index += 1;
      this.skipSpace();
      const name = this.parseName();
      this.skipSpace();
      if (this.source[this.index] !== '.') {
        throw new LambdaParseError('A lambda needs a dot after its parameter.', this.index);
      }
      this.index += 1;
      return lam(name, this.parseExpression());
    }

    let expr = this.parseAtom();
    while (true) {
      this.skipSpace();
      const next = this.source[this.index];
      if (next === undefined || next === ')' || next === '.') break;
      expr = app(expr, this.parseAtom());
    }
    return expr;
  }

  private parseAtom(): LamExpr {
    this.skipSpace();
    const char = this.source[this.index];
    if (char === '(') {
      this.index += 1;
      const expr = this.parseExpression();
      this.skipSpace();
      if (this.source[this.index] !== ')') {
        throw new LambdaParseError('This group is missing its closing ).', this.index);
      }
      this.index += 1;
      return expr;
    }
    return varNode(this.parseName());
  }

  private parseName(): string {
    this.skipSpace();
    const start = this.index;
    while (this.index < this.source.length && /[A-Za-z0-9_']/.test(this.source[this.index])) {
      this.index += 1;
    }
    if (start === this.index) {
      throw new LambdaParseError('A variable name was expected.', this.index);
    }
    return this.source.slice(start, this.index);
  }
}

export function parseLambda(source: string): LamExpr {
  return new LambdaParser(source).parse();
}

export function compileLambdaTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<LambdaMachineState>[] {
  const limit = Math.max(1, maxSteps);

  let expression: LamExpr;
  try {
    expression = parseLambda(code);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not parse the expression.';
    return [
      {
        stepIndex: 0,
        activeSpan: null,
        narration: `I can't run this yet: ${message}`,
        output: '',
        machineState: {
          expression: varNode('error'),
          redexId: null,
          step: 0,
          lastReduction: null,
          normalForm: false,
          lastAction: null,
          halted: false,
        },
        isHalted: true,
        error: message,
      },
    ];
  }

  let redex = findRedex(expression);
  let step = 0;
  let output = '';
  let lastReduction: LambdaReduction | null = null;
  let lastAction: LambdaAction | null = null;
  let normalForm = redex === null;
  let halted = normalForm;

  const snapshot = (): LambdaMachineState => ({
    expression,
    redexId: redex?.id ?? null,
    step,
    lastReduction: lastReduction
      ? { ...lastReduction, alphaRenames: lastReduction.alphaRenames.map((item) => ({ ...item })) }
      : null,
    normalForm,
    lastAction,
    halted,
  });

  const steps: ExecutionStep<LambdaMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration: normalForm
        ? 'The expression is already in beta-normal form.'
        : `The leftmost outermost redex is ${redex ? format(redex) : 'none'}. Normal-order reduction will rewrite it next.`,
      output,
      machineState: snapshot(),
      isHalted: halted,
    },
  ];

  if (halted) return steps;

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

  while (redex && step < limit) {
    const before = format(expression);
    const redexText = format(redex);

    if (redex.kind !== 'apply' || redex.fn.kind !== 'lambda') break;
    const parameter = redex.fn.param;
    const argument = redex.arg;
    const argumentText = format(argument);
    const alphaRenames: AlphaRename[] = [];
    const reduced = substitute(redex.fn.body, parameter, argument, alphaRenames);
    expression = replaceById(expression, redex.id, reduced);
    step += 1;
    redex = findRedex(expression);
    const after = format(expression);
    lastReduction = {
      from: before,
      to: after,
      redex: redexText,
      parameter,
      argument: argumentText,
      alphaRenames,
    };
    lastAction = {
      id: step,
      label: alphaRenames.length > 0 ? 'α, β' : 'β',
      detail: `${redexText} → [${parameter} := ${argumentText}] → ${after}.`,
    };
    normalForm = redex === null;
    pushStep(lastAction.detail);
  }

  if (redex && step >= limit) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(message, { isHalted: true, error: message });
    return steps;
  }

  normalForm = true;
  halted = true;
  output += `normal form: ${format(expression)}\n`;
  lastAction = {
    id: step,
    label: 'normal form',
    detail: `No beta redex remains. The normal form is ${format(expression)}.`,
  };
  pushStep(lastAction.detail, { isHalted: true });

  return steps;
}
