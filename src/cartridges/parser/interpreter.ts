import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export type TokenKind =
  | 'NUMBER'
  | 'IDENT'
  | 'PLUS'
  | 'MINUS'
  | 'STAR'
  | 'SLASH'
  | 'CARET'
  | 'LPAREN'
  | 'RPAREN'
  | 'EQ'
  | 'NE'
  | 'LT'
  | 'GT'
  | 'LE'
  | 'GE'
  | 'AND'
  | 'OR'
  | 'NOT'
  | 'EOF';

export interface TokenView {
  index: number;
  kind: TokenKind;
  text: string;
  from: number;
  to: number;
}

export interface AstView {
  id: number;
  kind: 'number' | 'ident' | 'unary' | 'binary';
  label: string;
  op?: string;
  left?: AstView;
  right?: AstView;
}

export interface ParserAction {
  id: number;
  label: string;
  detail: string;
}

export interface ParserMachineState {
  phase: 'lex' | 'parse' | 'done';
  source: string;
  tokens: TokenView[];
  scanIndex: number;
  activeToken: number | null;
  operandStack: AstView[];
  operatorStack: string[];
  ast: AstView | null;
  lastAction: ParserAction | null;
  halted: boolean;
}

interface Token extends TokenView {
  span: TokenSpan;
}

let astId = 1;

const KIND_LABELS: Record<TokenKind, string> = {
  NUMBER: 'NUMBER',
  IDENT: 'IDENT',
  PLUS: 'PLUS',
  MINUS: 'MINUS',
  STAR: 'STAR',
  SLASH: 'SLASH',
  CARET: 'CARET',
  LPAREN: 'LPAREN',
  RPAREN: 'RPAREN',
  EQ: 'EQ',
  NE: 'NE',
  LT: 'LT',
  GT: 'GT',
  LE: 'LE',
  GE: 'GE',
  AND: 'AND',
  OR: 'OR',
  NOT: 'NOT',
  EOF: 'EOF',
};

const BINARY_POWER: Record<string, number> = {
  OR: 1,
  AND: 2,
  EQ: 3,
  NE: 3,
  LT: 3,
  GT: 3,
  LE: 3,
  GE: 3,
  PLUS: 4,
  MINUS: 4,
  STAR: 5,
  SLASH: 5,
  CARET: 6,
};

const OPERATOR_TEXT: Record<string, string> = {
  PLUS: '+',
  MINUS: '-',
  STAR: '*',
  SLASH: '/',
  CARET: '^',
  EQ: '==',
  NE: '!=',
  LT: '<',
  GT: '>',
  LE: '<=',
  GE: '>=',
  AND: '&&',
  OR: '||',
  NOT: '!',
};

function lex(source: string): { tokens: Token[]; steps: Token[][]; error?: string; span?: TokenSpan } {
  const tokens: Token[] = [];
  const steps: Token[][] = [];
  let index = 0;

  const push = (kind: TokenKind, text: string, from: number, to: number) => {
    tokens.push({
      index: tokens.length,
      kind,
      text,
      from,
      to,
      span: { from, to },
    });
    steps.push(tokens.map((token) => ({ ...token })));
  };

  while (index < source.length) {
    const char = source[index];
    if (/\s/.test(char)) {
      index += 1;
      continue;
    }
    const start = index;

    if (/\d/.test(char)) {
      while (index < source.length && /\d/.test(source[index])) index += 1;
      push('NUMBER', source.slice(start, index), start, index);
      continue;
    }

    if (/[A-Za-z_]/.test(char)) {
      while (index < source.length && /[A-Za-z0-9_]/.test(source[index])) index += 1;
      push('IDENT', source.slice(start, index), start, index);
      continue;
    }

    const pair = source.slice(index, index + 2);
    const pairKind: TokenKind | null =
      pair === '=='
        ? 'EQ'
        : pair === '!='
          ? 'NE'
          : pair === '<='
            ? 'LE'
            : pair === '>='
              ? 'GE'
              : pair === '&&'
                ? 'AND'
                : pair === '||'
                  ? 'OR'
                  : null;
    if (pairKind) {
      index += 2;
      push(pairKind, pair, start, index);
      continue;
    }

    const singleKind: TokenKind | null =
      char === '+'
        ? 'PLUS'
        : char === '-'
          ? 'MINUS'
          : char === '*'
            ? 'STAR'
            : char === '/'
              ? 'SLASH'
              : char === '^'
                ? 'CARET'
                : char === '('
                  ? 'LPAREN'
                  : char === ')'
                    ? 'RPAREN'
                    : char === '<'
                      ? 'LT'
                      : char === '>'
                        ? 'GT'
                        : char === '!'
                          ? 'NOT'
                          : null;

    if (!singleKind) {
      return {
        tokens,
        steps,
        error: `Unexpected character "${char}".`,
        span: { from: start, to: start + 1 },
      };
    }

    index += 1;
    push(singleKind, char, start, index);
  }

  push('EOF', 'end', source.length, source.length);
  return { tokens, steps };
}

function token(label: string, kind: AstView['kind'] = 'ident'): AstView {
  return { id: astId++, kind, label };
}

function combine(op: string, left: AstView, right?: AstView): AstView {
  return {
    id: astId++,
    kind: right ? 'binary' : 'unary',
    label: op,
    op,
    left,
    right,
  };
}

function formatAst(node: AstView): string {
  if (node.kind === 'number' || node.kind === 'ident') return node.label;
  if (node.kind === 'unary') return `(${node.op}${formatAst(node.left as AstView)})`;
  return `(${formatAst(node.left as AstView)} ${node.op} ${formatAst(node.right as AstView)})`;
}

function evaluateAst(node: AstView): number | boolean | null {
  if (node.kind === 'number') return Number(node.label);
  if (node.kind === 'ident') return null;
  if (node.kind === 'unary') {
    const value = evaluateAst(node.left as AstView);
    if (value === null) return null;
    if (node.op === '!') return typeof value === 'boolean' ? !value : value === 0;
    return typeof value === 'number' ? -value : null;
  }

  const left = evaluateAst(node.left as AstView);
  const right = evaluateAst(node.right as AstView);
  if (left === null || right === null) return null;

  if (node.op === '+') return Number(left) + Number(right);
  if (node.op === '-') return Number(left) - Number(right);
  if (node.op === '*') return Number(left) * Number(right);
  if (node.op === '/') return Number(left) / Number(right);
  if (node.op === '^') return Number(left) ** Number(right);
  if (node.op === '==') return left === right;
  if (node.op === '!=') return left !== right;
  if (node.op === '<') return left < right;
  if (node.op === '>') return left > right;
  if (node.op === '<=') return left <= right;
  if (node.op === '>=') return left >= right;
  if (node.op === '&&') return Boolean(left) && Boolean(right);
  if (node.op === '||') return Boolean(left) || Boolean(right);
  return null;
}

interface OperatorEntry {
  kind: TokenKind;
  text: string;
  precedence: number;
  rightAssociative: boolean;
  unary: boolean;
  tokenIndex: number;
}


export function compileParserTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<ParserMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const lexed = lex(code);
  const tokens = lexed.tokens;
  let phase: ParserMachineState['phase'] = 'lex';
  let scanIndex = 0;
  let activeToken: number | null = null;
  let operands: AstView[] = [];
  let operators: OperatorEntry[] = [];
  let ast: AstView | null = null;
  let lastAction: ParserAction | null = null;
  let halted = false;
  let output = '';
  let executed = 0;

  const tokenViews = (count = tokens.length): TokenView[] =>
    tokens.slice(0, count).map((item) => ({
      index: item.index,
      kind: item.kind,
      text: item.text,
      from: item.from,
      to: item.to,
    }));

  const snapshot = (): ParserMachineState => ({
    phase,
    source: code,
    tokens: tokenViews(
      phase === 'lex' ? (activeToken === null ? 0 : activeToken + 1) : tokens.length,
    ),
    scanIndex,
    activeToken,
    operandStack: operands.map((item) => ({ ...item })),
    operatorStack: operators.map((item) => item.text),
    ast,
    lastAction,
    halted,
  });

  const steps: ExecutionStep<ParserMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration: 'The lexer reads the source left to right and groups characters into typed tokens.',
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

  if (lexed.error) {
    phase = 'lex';
    activeToken = tokens.length - 1;
    scanIndex = lexed.span?.to ?? 0;
    lastAction = { id: executed, label: 'lex error', detail: lexed.error };
    pushStep(lexed.span ?? null, lexed.error, { isHalted: true, error: lexed.error });
    return steps;
  }

  for (let stepIndex = 0; stepIndex < lexed.steps.length; stepIndex += 1) {
    const produced = lexed.steps[stepIndex];
    const latest = produced[produced.length - 1];
    scanIndex = latest.to;
    activeToken = latest.index;
    lastAction = {
      id: executed,
      label: 'lex',
      detail: `${KIND_LABELS[latest.kind]} ${JSON.stringify(latest.text)} at ${latest.from} to ${latest.to}.`,
    };
    pushStep(latest.span, lastAction.detail);
    executed += 1;
  }

  phase = 'parse';
  scanIndex = code.length;
  activeToken = null;

  const pushOperator = (entry: OperatorEntry) => {
    operators.push(entry);
  };

  const reduceTop = (forToken: Token) => {
    const entry = operators.pop();
    if (!entry) return;
    if (entry.unary) {
      const operand = operands.pop();
      if (!operand) throw new Error('A unary operator is missing its operand.');
      operands.push(combine(entry.text, operand));
    } else {
      const right = operands.pop();
      const left = operands.pop();
      if (!left || !right) throw new Error('A binary operator is missing an operand.');
      operands.push(combine(entry.text, left, right));
    }
    lastAction = {
      id: executed,
      label: 'reduce',
      detail: `Reduce ${entry.text}. The parse stack now has ${operands.length} operand${operands.length === 1 ? '' : 's'}.`,
    };
    pushStep(entry.tokenIndex >= 0 ? tokens[entry.tokenIndex].span : forToken.span, lastAction.detail);
    executed += 1;
  };

  try {
    for (let tokenIndex = 0; tokenIndex < tokens.length; tokenIndex += 1) {
      if (executed >= limit) {
        const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
        pushStep(null, message, { isHalted: true, error: message });
        return steps;
      }

      const current = tokens[tokenIndex];
      activeToken = tokenIndex;

      if (current.kind === 'NUMBER' || current.kind === 'IDENT') {
        operands.push(
          current.kind === 'NUMBER'
            ? token(current.text, 'number')
            : token(current.text, 'ident'),
        );
        lastAction = {
          id: executed,
          label: 'shift',
          detail: `Push ${KIND_LABELS[current.kind]} ${current.text} onto the operand stack.`,
        };
        pushStep(current.span, lastAction.detail);
        executed += 1;
        continue;
      }

      if (current.kind === 'LPAREN') {
        pushOperator({
          kind: current.kind,
          text: '(',
          precedence: 0,
          rightAssociative: false,
          unary: false,
          tokenIndex,
        });
        lastAction = { id: executed, label: 'push', detail: 'Push ( onto the operator stack.' };
        pushStep(current.span, lastAction.detail);
        executed += 1;
        continue;
      }

      if (current.kind === 'RPAREN') {
        while (operators.length > 0 && operators[operators.length - 1].kind !== 'LPAREN') {
          reduceTop(current);
        }
        if (operators.length === 0 || operators[operators.length - 1].kind !== 'LPAREN') {
          throw new Error('There is a ) without a matching (.');
        }
        operators.pop();
        lastAction = {
          id: executed,
          label: 'close',
          detail: 'Pop the matching ( from the operator stack.',
        };
        pushStep(current.span, lastAction.detail);
        executed += 1;
        continue;
      }

      if (current.kind === 'EOF') {
        while (operators.length > 0) reduceTop(current);
        lastAction = { id: executed, label: 'end', detail: 'The token stream ends.' };
        pushStep(current.span, lastAction.detail);
        executed += 1;
        continue;
      }

      const previous = tokens[tokenIndex - 1];
      const unary =
        current.kind === 'NOT' ||
        (current.kind === 'MINUS' &&
          (!previous ||
            ['PLUS', 'MINUS', 'STAR', 'SLASH', 'CARET', 'EQ', 'NE', 'LT', 'GT', 'LE', 'GE', 'AND', 'OR', 'NOT', 'LPAREN'].includes(previous.kind)));

      const precedence = unary ? 7 : BINARY_POWER[current.kind] ?? 0;
      const rightAssociative = current.kind === 'CARET' || unary;

      while (operators.length > 0) {
        const top = operators[operators.length - 1];
        if (top.kind === 'LPAREN') break;
        if (
          top.precedence > precedence ||
          (top.precedence === precedence && !rightAssociative)
        ) {
          reduceTop(current);
        } else {
          break;
        }
      }

      pushOperator({
        kind: current.kind,
        text: OPERATOR_TEXT[current.kind] ?? current.text,
        precedence,
        rightAssociative,
        unary,
        tokenIndex,
      });
      lastAction = {
        id: executed,
        label: 'push operator',
        detail: `Push ${OPERATOR_TEXT[current.kind] ?? current.text} with binding power ${precedence}.`,
      };
      pushStep(current.span, lastAction.detail);
      executed += 1;
    }

    if (operands.length !== 1) {
      throw new Error('The expression did not reduce to one AST root.');
    }

    ast = operands[0];
    phase = 'done';
    halted = true;
    const formatted = formatAst(ast);
    const evaluated = evaluateAst(ast);
    output += `AST: ${formatted}\n`;
    if (evaluated !== null) output += `value: ${evaluated}\n`;
    lastAction = {
      id: executed,
      label: 'done',
      detail: `Built ${formatted}${evaluated !== null ? ` = ${evaluated}` : ''}.`,
    };
    pushStep(null, lastAction.detail, { isHalted: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'The parser stopped.';
    lastAction = { id: executed, label: 'error', detail: message };
    pushStep(tokens[Math.min(activeToken ?? 0, tokens.length - 1)]?.span ?? null, message, {
      isHalted: true,
      error: message,
    });
  }

  return steps;
}
