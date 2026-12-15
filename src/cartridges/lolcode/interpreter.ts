import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export type LolValue = number | string | boolean | null;

interface LolToken {
  text: string;
  upper: string;
  from: number;
  to: number;
  kind: 'word' | 'string' | 'number';
}

interface LolExpr {
  type: 'literal' | 'variable' | 'binary';
  span: TokenSpan;
  value?: LolValue;
  name?: string;
  op?: 'sum' | 'diff' | 'produkt' | 'both' | 'mod';
  left?: LolExpr;
  right?: LolExpr;
}

type LolInstructionKind =
  | 'start'
  | 'halt'
  | 'declare'
  | 'assign'
  | 'visible'
  | 'expr'
  | 'if'
  | 'else-jump'
  | 'loop-start'
  | 'loop-end';

interface LolInstruction {
  kind: LolInstructionKind;
  span: TokenSpan;
  name?: string;
  expr?: LolExpr;
  falseTarget?: number;
  target?: number;
  label?: string;
  varName?: string;
  direction?: 'up' | 'down';
  condType?: 'til' | 'wile';
  condition?: LolExpr;
  exitTarget?: number;
  startIndex?: number;
}

type IfControl = {
  kind: 'if';
  index: number;
  hasElse: boolean;
  yaSeen: boolean;
  elseJumpIndex?: number;
};

type LoopControl = {
  kind: 'loop';
  index: number;
  label: string;
};

type ControlEntry = IfControl | LoopControl;

export interface LolVariableView {
  name: string;
  value: LolValue;
}

export interface LolDecision {
  value: boolean;
  source: string;
}

export interface LolMutation {
  name: string;
  id: number;
}

export interface LolAction {
  id: number;
  label: string;
  detail: string;
}

export interface LolMachineState {
  variables: LolVariableView[];
  pc: number;
  decision: LolDecision | null;
  lastMutation: LolMutation | null;
  lastAction: LolAction | null;
  halted: boolean;
}

class LolParseError extends Error {
  span: TokenSpan;

  constructor(message: string, span: TokenSpan) {
    super(message);
    this.span = span;
  }
}

export function inspectLolValue(value: LolValue): string {
  if (value === null) return 'NOOB';
  if (typeof value === 'boolean') return value ? 'WIN' : 'LOSE';
  if (typeof value === 'string') return JSON.stringify(value);
  return String(value);
}

function printLolValue(value: LolValue): string {
  if (value === null) return 'NOOB';
  if (typeof value === 'boolean') return value ? 'WIN' : 'LOSE';
  return String(value);
}

function tokenizeLine(raw: string, lineStart: number): LolToken[] {
  const tokens: LolToken[] = [];
  let index = 0;

  while (index < raw.length) {
    const char = raw[index];
    if (/\s/.test(char) || char === ',') {
      index += 1;
      continue;
    }

    const start = index;
    if (char === '"') {
      index += 1;
      while (index < raw.length && raw[index] !== '"') index += 1;
      if (index >= raw.length) {
        throw new LolParseError('A string is missing its closing quote.', {
          from: lineStart + start,
          to: lineStart + raw.length,
        });
      }
      index += 1;
      tokens.push({
        text: raw.slice(start + 1, index - 1),
        upper: raw.slice(start + 1, index - 1).toUpperCase(),
        from: lineStart + start,
        to: lineStart + index,
        kind: 'string',
      });
      continue;
    }

    if (/[-\d]/.test(char) && /^-?\d+$/.test(raw.slice(start).match(/^-?\d+/)?.[0] ?? '')) {
      const match = raw.slice(start).match(/^-?\d+/)?.[0] ?? '';
      index += match.length;
      tokens.push({
        text: match,
        upper: match,
        from: lineStart + start,
        to: lineStart + index,
        kind: 'number',
      });
      continue;
    }

    while (index < raw.length && !/\s/.test(raw[index]) && raw[index] !== ',') index += 1;
    const text = raw.slice(start, index);
    if (text.toUpperCase() === 'BTW') break;
    tokens.push({
      text,
      upper: text.toUpperCase(),
      from: lineStart + start,
      to: lineStart + index,
      kind: 'word',
    });
  }

  return tokens;
}

function tokenMatches(tokens: LolToken[], index: number, ...words: string[]): boolean {
  if (index + words.length > tokens.length) return false;
  return words.every((word, offset) => {
    const token = tokens[index + offset];
    return token.kind !== 'string' && token.upper === word;
  });
}

function parseExpression(tokens: LolToken[], index: number): { expr: LolExpr; next: number } {
  const token = tokens[index];
  if (!token) {
    throw new LolParseError('An expression was expected.', {
      from: tokens[tokens.length - 1]?.to ?? 0,
      to: tokens[tokens.length - 1]?.to ?? 0,
    });
  }

  const binaryOps: Array<{
    words: string[];
    op: 'sum' | 'diff' | 'produkt' | 'both' | 'mod';
  }> = [
    { words: ['SUM', 'OF'], op: 'sum' },
    { words: ['DIFF', 'OF'], op: 'diff' },
    { words: ['PRODUKT', 'OF'], op: 'produkt' },
    { words: ['BOTH', 'SAEM'], op: 'both' },
    { words: ['MOD', 'OF'], op: 'mod' },
  ];

  for (const binary of binaryOps) {
    if (tokenMatches(tokens, index, ...binary.words)) {
      const left = parseExpression(tokens, index + binary.words.length);
      const separator = tokens[left.next];
      if (!separator || separator.upper !== 'AN') {
        throw new LolParseError('Expected AN between the two operands.', {
          from: separator?.from ?? left.expr.span.to,
          to: separator?.to ?? left.expr.span.to,
        });
      }
      const right = parseExpression(tokens, left.next + 1);
      return {
        expr: {
          type: 'binary',
          op: binary.op,
          left: left.expr,
          right: right.expr,
          span: { from: token.from, to: right.expr.span.to },
        },
        next: right.next,
      };
    }
  }

  if (token.kind === 'string') {
    return {
      expr: {
        type: 'literal',
        value: token.text,
        span: { from: token.from, to: token.to },
      },
      next: index + 1,
    };
  }

  if (token.kind === 'number') {
    return {
      expr: {
        type: 'literal',
        value: Number(token.text),
        span: { from: token.from, to: token.to },
      },
      next: index + 1,
    };
  }

  if (token.upper === 'WIN' || token.upper === 'LOSE' || token.upper === 'NOOB') {
    return {
      expr: {
        type: 'literal',
        value:
          token.upper === 'WIN' ? true : token.upper === 'LOSE' ? false : null,
        span: { from: token.from, to: token.to },
      },
      next: index + 1,
    };
  }

  if (token.upper === 'AN' || token.upper === 'R') {
    throw new LolParseError(`"${token.text}" is not a value.`, {
      from: token.from,
      to: token.to,
    });
  }

  return {
    expr: {
      type: 'variable',
      name: token.text,
      span: { from: token.from, to: token.to },
    },
    next: index + 1,
  };
}

function parseProgram(source: string): {
  instructions: LolInstruction[];
  error?: string;
  span?: TokenSpan;
} {
  const lines = source.split('\n');
  const instructions: LolInstruction[] = [];
  const control: ControlEntry[] = [];
  let lineStart = 0;

  try {
    for (const raw of lines) {
      const tokens = tokenizeLine(raw, lineStart);
      lineStart += raw.length + 1;
      if (tokens.length === 0) continue;

      const first = tokens[0];
      const span: TokenSpan = {
        from: tokens[0].from,
        to: tokens[tokens.length - 1].to,
      };

      if (first.upper === 'HAI') {
        instructions.push({ kind: 'start', span });
        continue;
      }

      if (first.upper === 'KTHXBYE') {
        instructions.push({ kind: 'halt', span });
        continue;
      }

      if (
        tokenMatches(tokens, 0, 'I', 'HAS', 'A') &&
        tokens[3] &&
        tokens[3].kind !== 'string'
      ) {
        const name = tokens[3].text;
        let expr: LolExpr | undefined;
        let next = 4;
        if (tokens[4] && tokens[4].upper === 'ITZ') {
          const parsed = parseExpression(tokens, 5);
          expr = parsed.expr;
          next = parsed.next;
        }
        if (next < tokens.length) {
          throw new LolParseError(`Unexpected "${tokens[next].text}" after declaration.`, {
            from: tokens[next].from,
            to: tokens[next].to,
          });
        }
        instructions.push({ kind: 'declare', name, expr, span });
        continue;
      }

      if (first.upper === 'VISIBLE') {
        const parsed = parseExpression(tokens, 1);
        if (parsed.next < tokens.length) {
          throw new LolParseError(`Unexpected "${tokens[parsed.next].text}" after VISIBLE.`, {
            from: tokens[parsed.next].from,
            to: tokens[parsed.next].to,
          });
        }
        instructions.push({ kind: 'visible', expr: parsed.expr, span });
        continue;
      }

      if (tokenMatches(tokens, 0, 'O', 'RLY?')) {
        const index = instructions.length;
        instructions.push({ kind: 'if', falseTarget: -1, span });
        control.push({ kind: 'if', index, hasElse: false, yaSeen: false });
        continue;
      }

      if (tokenMatches(tokens, 0, 'YA', 'RLY')) {
        const top = control[control.length - 1];
        if (!top || top.kind !== 'if' || top.hasElse) {
          throw new LolParseError('YA RLY needs an open O RLY? block.', span);
        }
        top.yaSeen = true;
        continue;
      }

      if (tokenMatches(tokens, 0, 'NO', 'WAI')) {
        const top = control[control.length - 1];
        if (!top || top.kind !== 'if' || top.hasElse || !top.yaSeen) {
          throw new LolParseError('NO WAI needs a YA RLY branch before it.', span);
        }
        const elseJumpIndex = instructions.length;
        instructions.push({ kind: 'else-jump', target: -1, span });
        top.hasElse = true;
        top.elseJumpIndex = elseJumpIndex;
        const ifInstruction = instructions[top.index];
        ifInstruction.falseTarget = instructions.length;
        continue;
      }

      if (first.upper === 'OIC') {
        const top = control[control.length - 1];
        if (!top || top.kind !== 'if') {
          throw new LolParseError('OIC has no matching O RLY?.', span);
        }
        const ifInstruction = instructions[top.index];
        if (!top.hasElse) ifInstruction.falseTarget = instructions.length;
        if (top.elseJumpIndex !== undefined) {
          instructions[top.elseJumpIndex].target = instructions.length;
        }
        control.pop();
        continue;
      }

      if (tokenMatches(tokens, 0, 'IM', 'IN', 'YR')) {
        const labelToken = tokens[3];
        if (!labelToken) {
          throw new LolParseError('A loop needs a label after IM IN YR.', span);
        }
        let index = 4;
        let direction: 'up' | 'down' | undefined;
        if (tokens[index] && (tokens[index].upper === 'UPPIN' || tokens[index].upper === 'NERFIN')) {
          direction = tokens[index].upper === 'UPPIN' ? 'up' : 'down';
          index += 1;
        }
        let varName: string | undefined;
        if (tokens[index] && tokens[index].upper === 'YR') {
          varName = tokens[index + 1]?.text;
          if (!varName) {
            throw new LolParseError('YR needs a variable name.', {
              from: tokens[index].from,
              to: tokens[index].to,
            });
          }
          index += 2;
        }
        let condType: 'til' | 'wile' | undefined;
        let condition: LolExpr | undefined;
        if (tokens[index] && (tokens[index].upper === 'TIL' || tokens[index].upper === 'WILE')) {
          condType = tokens[index].upper === 'TIL' ? 'til' : 'wile';
          const parsed = parseExpression(tokens, index + 1);
          condition = parsed.expr;
          index = parsed.next;
        }
        if (index < tokens.length) {
          throw new LolParseError(`Unexpected "${tokens[index].text}" in loop header.`, {
            from: tokens[index].from,
            to: tokens[index].to,
          });
        }
        const loopIndex = instructions.length;
        instructions.push({
          kind: 'loop-start',
          label: labelToken.text,
          varName,
          direction,
          condType,
          condition,
          exitTarget: -1,
          span,
        });
        control.push({ kind: 'loop', index: loopIndex, label: labelToken.text });
        continue;
      }

      if (tokenMatches(tokens, 0, 'IM', 'OUTTA', 'YR')) {
        const labelToken = tokens[3];
        const top = control[control.length - 1];
        if (!top || top.kind !== 'loop' || !labelToken || top.label !== labelToken.text) {
          throw new LolParseError('IM OUTTA YR must match the innermost loop label.', span);
        }
        const loopStart = instructions[top.index];
        instructions.push({
          kind: 'loop-end',
          label: labelToken.text,
          startIndex: top.index,
          varName: loopStart.varName,
          direction: loopStart.direction,
          span,
        });
        instructions[top.index].exitTarget = instructions.length;
        control.pop();
        continue;
      }

      if (tokens[1] && tokens[1].upper === 'R') {
        const parsed = parseExpression(tokens, 2);
        if (parsed.next < tokens.length) {
          throw new LolParseError(`Unexpected "${tokens[parsed.next].text}" after assignment.`, {
            from: tokens[parsed.next].from,
            to: tokens[parsed.next].to,
          });
        }
        instructions.push({ kind: 'assign', name: first.text, expr: parsed.expr, span });
        continue;
      }

      const parsed = parseExpression(tokens, 0);
      if (parsed.next < tokens.length) {
        throw new LolParseError(`Unexpected "${tokens[parsed.next].text}" after expression.`, {
          from: tokens[parsed.next].from,
          to: tokens[parsed.next].to,
        });
      }
      instructions.push({ kind: 'expr', expr: parsed.expr, span });
    }

    if (control.length > 0) {
      const top = control[control.length - 1];
      const instruction = instructions[top.index];
      throw new LolParseError('A block is still open at the end of the program.', instruction.span);
    }
  } catch (error) {
    if (error instanceof LolParseError) {
      return { instructions, error: error.message, span: error.span };
    }
    return {
      instructions,
      error: 'The program could not be parsed.',
      span: { from: 0, to: 0 },
    };
  }

  return { instructions };
}

function truthy(value: LolValue): boolean {
  if (value === null) return false;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value !== 0;
  return value.length > 0;
}

function evaluate(expr: LolExpr, variables: Map<string, LolValue>): LolValue {
  if (expr.type === 'literal') return expr.value ?? null;

  if (expr.type === 'variable') {
    if (!variables.has(expr.name ?? '')) {
      throw new Error(`I don't know the variable ${expr.name}.`);
    }
    return variables.get(expr.name ?? '') ?? null;
  }

  const left = evaluate(expr.left as LolExpr, variables);
  const right = evaluate(expr.right as LolExpr, variables);

  if (expr.op === 'both') {
    return left === right;
  }

  if (typeof left !== 'number' || typeof right !== 'number') {
    throw new Error(`${expr.op?.toUpperCase() ?? 'This operation'} needs two numbers.`);
  }

  if (expr.op === 'sum') return left + right;
  if (expr.op === 'diff') return left - right;
  if (expr.op === 'produkt') return left * right;
  if (expr.op === 'mod') {
    if (right === 0) throw new Error('Modulo by zero.');
    return left % right;
  }
  return null;
}

export function compileLolcodeTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<LolMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const parsed = parseProgram(code);

  const emptyVariables: LolVariableView[] = [{ name: 'IT', value: null }];
  if (parsed.error) {
    return [
      {
        stepIndex: 0,
        activeSpan: parsed.span ?? null,
        narration: `I can't run this yet: ${parsed.error}`,
        output: '',
        machineState: {
          variables: emptyVariables,
          pc: 0,
          decision: null,
          lastMutation: null,
          lastAction: null,
          halted: false,
        },
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  const instructions = parsed.instructions;
  const variables = new Map<string, LolValue>([['IT', null]]);
  let pc = 0;
  let decision: LolDecision | null = null;
  let lastMutation: LolMutation | null = null;
  let lastAction: LolAction | null = null;
  let halted = false;
  let output = '';
  let executed = 0;

  const snapshot = (): LolMachineState => ({
    variables: Array.from(variables.entries()).map(([name, value]) => ({ name, value })),
    pc,
    decision: decision ? { ...decision } : null,
    lastMutation: lastMutation ? { ...lastMutation } : null,
    lastAction,
    halted,
  });

  const steps: ExecutionStep<LolMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'IT starts as NOOB. Declare variables with I HAS A, and use VISIBLE to print.',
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

  while (pc >= 0 && pc < instructions.length && executed < limit) {
    const instruction = instructions[pc];
    pc += 1;
    let narration = '';
    let error: string | undefined;

    try {
      switch (instruction.kind) {
        case 'start':
          narration = 'Start the program.';
          break;
        case 'halt':
          halted = true;
          narration = 'KTHXBYE. Halt the program.';
          break;
        case 'declare': {
          const value = instruction.expr ? evaluate(instruction.expr, variables) : null;
          variables.set(instruction.name as string, value);
          lastMutation = { name: instruction.name as string, id: executed };
          narration = `Declare ${instruction.name} as ${inspectLolValue(value)}.`;
          break;
        }
        case 'assign': {
          if (!variables.has(instruction.name as string)) {
            throw new Error(`I don't know the variable ${instruction.name}.`);
          }
          const value = evaluate(instruction.expr as LolExpr, variables);
          variables.set(instruction.name as string, value);
          lastMutation = { name: instruction.name as string, id: executed };
          narration = `Set ${instruction.name} to ${inspectLolValue(value)}.`;
          break;
        }
        case 'visible': {
          const value = evaluate(instruction.expr as LolExpr, variables);
          output += `${printLolValue(value)}\n`;
          narration = `VISIBLE prints ${inspectLolValue(value)}.`;
          break;
        }
        case 'expr': {
          const value = evaluate(instruction.expr as LolExpr, variables);
          variables.set('IT', value);
          lastMutation = { name: 'IT', id: executed };
          narration = `Evaluate the expression. IT is now ${inspectLolValue(value)}.`;
          break;
        }
        case 'if': {
          const value = variables.get('IT') ?? null;
          const condition = truthy(value);
          decision = { value: condition, source: 'O RLY?' };
          if (!condition) pc = instruction.falseTarget ?? pc;
          narration = condition
            ? 'O RLY? sees IT as true, so run the YA RLY branch.'
            : 'O RLY? sees IT as false, so skip to NO WAI or OIC.';
          break;
        }
        case 'else-jump':
          pc = instruction.target ?? pc;
          narration = 'The true branch finished, so jump past the else branch.';
          break;
        case 'loop-start': {
          if (instruction.condition && instruction.condType) {
            const value = truthy(evaluate(instruction.condition, variables));
            decision = {
              value,
              source: `${instruction.condType.toUpperCase()} loop condition`,
            };
            const exit = instruction.condType === 'til' ? value : !value;
            if (exit) {
              pc = instruction.exitTarget ?? pc;
              narration = `The ${instruction.condType.toUpperCase()} condition is ${value ? 'true' : 'false'}, so leave the loop.`;
            } else {
              narration = `The ${instruction.condType.toUpperCase()} condition is ${value ? 'true' : 'false'}, so run the loop body.`;
            }
          } else {
            narration = 'Enter the loop body.';
          }
          break;
        }
        case 'loop-end': {
          if (instruction.varName) {
            const current = variables.get(instruction.varName);
            if (typeof current !== 'number') {
              throw new Error(`${instruction.varName} needs to be a number for UPPIN or NERFIN.`);
            }
            const next = current + (instruction.direction === 'down' ? -1 : 1);
            variables.set(instruction.varName, next);
            lastMutation = { name: instruction.varName, id: executed };
            narration = `${instruction.direction === 'down' ? 'NERFIN' : 'UPPIN'} ${instruction.varName} to ${next}. Jump back to the loop condition.`;
          } else {
            narration = 'Jump back to the loop condition.';
          }
          pc = instruction.startIndex ?? pc;
          break;
        }
        default:
          break;
      }
    } catch (caught) {
      error = caught instanceof Error ? caught.message : 'Runtime error';
      narration = error;
    }

    lastAction = {
      id: executed,
      label: instruction.kind,
      detail: error ?? narration,
    };

    pushStep(instruction.span, narration, error ? { isHalted: true, error } : halted ? { isHalted: true } : {});
    executed += 1;

    if (error || halted) return steps;
  }

  if (executed >= limit && pc < instructions.length) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true, error: message });
    return steps;
  }

  pushStep(null, 'Done. The program ran off the end of its instructions.', {
    isHalted: true,
  });
  return steps;
}
