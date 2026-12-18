import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export type RockValue = number | string;

export interface RockPoetic {
  words: string[];
  lengths: number[];
  digits: string;
  value: number;
}

export interface RockCondition {
  value: boolean;
  text: string;
}

export interface RockAction {
  id: number;
  label: string;
  detail: string;
}

export interface RockMachineState {
  variables: Array<{ name: string; value: string }>;
  condition: RockCondition | null;
  poetic: RockPoetic | null;
  lastAction: RockAction | null;
  halted: boolean;
}

type RockStatement =
  | { kind: 'put'; variable: string; expr: string; span: TokenSpan }
  | { kind: 'build-up' | 'knock-down'; variable: string; span: TokenSpan }
  | { kind: 'shout'; expr: string; span: TokenSpan }
  | {
      kind: 'if';
      condition: string;
      thenBlock: RockStatement[];
      elseBlock: RockStatement[];
      span: TokenSpan;
    }
  | { kind: 'while'; condition: string; body: RockStatement[]; span: TokenSpan };

interface Frame {
  indent: number;
  kind: 'root' | 'if' | 'else' | 'while';
  container: RockStatement[];
}

function parseStatementHeader(
  line: string,
  span: TokenSpan,
): { statement?: RockStatement; opens?: 'if' | 'while' } {
  let match: RegExpMatchArray | null;

  if ((match = line.match(/^Put\s+(.+)\s+into\s+(.+)$/i))) {
    return { statement: { kind: 'put', expr: match[1], variable: match[2].trim(), span } };
  }
  if ((match = line.match(/^Let\s+(.+)\s+be\s+(.+)$/i))) {
    return { statement: { kind: 'put', variable: match[1].trim(), expr: match[2], span } };
  }
  if ((match = line.match(/^Build\s+(.+)\s+up$/i))) {
    return { statement: { kind: 'build-up', variable: match[1].trim(), span } };
  }
  if ((match = line.match(/^Knock\s+(.+)\s+down$/i))) {
    return { statement: { kind: 'knock-down', variable: match[1].trim(), span } };
  }
  if ((match = line.match(/^Shout\s+(.+)$/i))) {
    return { statement: { kind: 'shout', expr: match[1], span } };
  }
  if ((match = line.match(/^If\s+(.+)$/i))) {
    return {
      statement: {
        kind: 'if',
        condition: match[1],
        thenBlock: [],
        elseBlock: [],
        span,
      },
      opens: 'if',
    };
  }
  if ((match = line.match(/^While\s+(.+)$/i))) {
    return {
      statement: { kind: 'while', condition: match[1], body: [], span },
      opens: 'while',
    };
  }

  return {};
}

function parseProgram(code: string): {
  statements: RockStatement[];
  error?: string;
  span?: TokenSpan;
} {
  const root: RockStatement[] = [];
  const stack: Frame[] = [{ indent: -1, kind: 'root', container: root }];
  let offset = 0;

  for (const raw of code.split('\n')) {
    const span = { from: offset, to: offset + raw.length };
    offset += raw.length + 1;
    if (!raw.trim()) continue;
    const indent = raw.match(/^\s*/)?.[0].length ?? 0;
    const line = raw.trim();

    if (/^Else$/i.test(line)) {
      while (stack.length > 1 && stack[stack.length - 1].indent > indent) stack.pop();
      const top = stack[stack.length - 1];
      if (!top || top.kind !== 'if' || top.indent !== indent) {
        return { statements: root, error: 'Else needs an If at the same indentation.', span };
      }
      const parent = stack[stack.length - 2];
      const ifNode = parent.container[parent.container.length - 1];
      if (!ifNode || ifNode.kind !== 'if') {
        return { statements: root, error: 'Else could not find its If.', span };
      }
      top.kind = 'else';
      top.container = ifNode.elseBlock;
      continue;
    }

    while (stack.length > 1 && stack[stack.length - 1].indent >= indent) stack.pop();
    const parsed = parseStatementHeader(line, span);
    if (!parsed.statement) {
      return { statements: root, error: `I don't know the Rockstar line "${line}".`, span };
    }

    const parent = stack[stack.length - 1];
    parent.container.push(parsed.statement);

    if (parsed.opens === 'if') {
      stack.push({
        indent,
        kind: 'if',
        container: (parsed.statement as Extract<RockStatement, { kind: 'if' }>).thenBlock,
      });
    } else if (parsed.opens === 'while') {
      stack.push({
        indent,
        kind: 'while',
        container: (parsed.statement as Extract<RockStatement, { kind: 'while' }>).body,
      });
    }
  }

  return { statements: root };
}

function variableKey(name: string): string {
  return name.trim().toLowerCase();
}

function formatValue(value: RockValue): string {
  return typeof value === 'string' ? JSON.stringify(value) : String(value);
}

function evaluateExpression(
  text: string,
  variables: Map<string, { name: string; value: RockValue }>,
): { value: RockValue; poetic: RockPoetic | null } {
  const trimmed = text.trim();
  if (/^-?\d+$/.test(trimmed)) return { value: Number(trimmed), poetic: null };
  if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
    return { value: trimmed.slice(1, -1), poetic: null };
  }

  const variable = variables.get(variableKey(trimmed));
  if (variable) return { value: variable.value, poetic: null };

  const words = trimmed.split(/\s+/).filter(Boolean);
  const lengths = words.map((word) => {
    const letters = word.replace(/[^A-Za-z]/g, '');
    return letters.length % 10;
  });
  const digits = lengths.join('');
  const value = Number(digits || '0');
  return { value, poetic: { words, lengths, digits, value } };
}

function compareValues(left: RockValue, right: RockValue): number {
  const leftNumber = typeof left === 'number' ? left : Number(left);
  const rightNumber = typeof right === 'number' ? right : Number(right);
  if (!Number.isNaN(leftNumber) && !Number.isNaN(rightNumber)) return leftNumber - rightNumber;
  return String(left).localeCompare(String(right));
}

function evaluateCondition(
  text: string,
  variables: Map<string, { name: string; value: RockValue }>,
): { value: boolean; text: string; poetic: RockPoetic | null } {
  const patterns: Array<[RegExp, (comparison: number) => boolean, string]> = [
    [/^(.+?)\s+is greater than\s+(.+)$/i, (comparison) => comparison > 0, '>'],
    [/^(.+?)\s+is less than\s+(.+)$/i, (comparison) => comparison < 0, '<'],
    [/^(.+?)\s+is not\s+(.+)$/i, (comparison) => comparison !== 0, '!='],
    [/^(.+?)\s+is\s+(.+)$/i, (comparison) => comparison === 0, '=='],
  ];

  for (const [pattern, test, symbol] of patterns) {
    const match = text.match(pattern);
    if (match) {
      const left = evaluateExpression(match[1], variables);
      const right = evaluateExpression(match[2], variables);
      const comparison = compareValues(left.value, right.value);
      return {
        value: test(comparison),
        text: `${formatValue(left.value)} ${symbol} ${formatValue(right.value)}`,
        poetic: right.poetic ?? left.poetic,
      };
    }
  }

  const evaluated = evaluateExpression(text, variables);
  return {
    value: evaluated.value !== 0 && evaluated.value !== '',
    text: formatValue(evaluated.value),
    poetic: evaluated.poetic,
  };
}

function emptyState(): RockMachineState {
  return {
    variables: [],
    condition: null,
    poetic: null,
    lastAction: null,
    halted: false,
  };
}

export function compileRockstarTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<RockMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const parsed = parseProgram(code);

  if (parsed.error) {
    return [
      {
        stepIndex: 0,
        activeSpan: parsed.span ?? null,
        narration: `I can't sing this yet: ${parsed.error}`,
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  const variables = new Map<string, { name: string; value: RockValue }>();
  let condition: RockCondition | null = null;
  let poetic: RockPoetic | null = null;
  let lastAction: RockAction | null = null;
  let halted = false;
  let output = '';
  let executed = 0;

  class RockStepLimit extends Error {}

  const snapshot = (): RockMachineState => ({
    variables: Array.from(variables.values()).map((variable) => ({
      name: variable.name,
      value: formatValue(variable.value),
    })),
    condition: condition ? { ...condition } : null,
    poetic: poetic ? { ...poetic, words: [...poetic.words], lengths: [...poetic.lengths] } : null,
    lastAction,
    halted,
  });

  const steps: ExecutionStep<RockMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'The stage is empty. Rockstar reads each line as a lyric, assigns values, and shouts the chorus.',
      output,
      machineState: snapshot(),
    },
  ];

  const record = (span: TokenSpan, detail: string) => {
    lastAction = { id: executed, label: 'lyric', detail };
    steps.push({
      stepIndex: steps.length,
      activeSpan: span,
      narration: detail,
      output,
      machineState: snapshot(),
    });
    executed += 1;
    if (executed >= limit) throw new RockStepLimit();
  };

  const getVariable = (name: string): { name: string; value: RockValue } => {
    const key = variableKey(name);
    const existing = variables.get(key);
    if (existing) return existing;
    const created = { name: name.trim(), value: 0 as RockValue };
    variables.set(key, created);
    return created;
  };

  const runBlock = (statements: RockStatement[]) => {
    for (const statement of statements) {
      if (statement.kind === 'put') {
        const evaluated = evaluateExpression(statement.expr, variables);
        const variable = getVariable(statement.variable);
        variable.value = evaluated.value;
        if (evaluated.poetic) poetic = evaluated.poetic;
        record(statement.span, `Put ${formatValue(evaluated.value)} into ${variable.name}.`);
      } else if (statement.kind === 'build-up' || statement.kind === 'knock-down') {
        const variable = getVariable(statement.variable);
        const numeric = typeof variable.value === 'number' ? variable.value : Number(variable.value) || 0;
        variable.value = numeric + (statement.kind === 'build-up' ? 1 : -1);
        record(
          statement.span,
          `${statement.kind === 'build-up' ? 'Build up' : 'Knock down'} ${variable.name} to ${variable.value}.`,
        );
      } else if (statement.kind === 'shout') {
        const evaluated = evaluateExpression(statement.expr, variables);
        if (evaluated.poetic) poetic = evaluated.poetic;
        const text = formatValue(evaluated.value).replace(/^"|"$/g, '');
        output += `${text}\n`;
        record(statement.span, `Shout ${text}.`);
      } else if (statement.kind === 'if') {
        const checked = evaluateCondition(statement.condition, variables);
        condition = { value: checked.value, text: checked.text };
        if (checked.poetic) poetic = checked.poetic;
        record(statement.span, `If ${checked.text} is ${checked.value ? 'true' : 'false'}.`);
        runBlock(checked.value ? statement.thenBlock : statement.elseBlock);
      } else if (statement.kind === 'while') {
        while (true) {
          const checked = evaluateCondition(statement.condition, variables);
          condition = { value: checked.value, text: checked.text };
          if (checked.poetic) poetic = checked.poetic;
          record(statement.span, `While ${checked.text} is ${checked.value ? 'true' : 'false'}.`);
          if (!checked.value) break;
          runBlock(statement.body);
        }
      }
    }
  };

  try {
    runBlock(parsed.statements);
    halted = true;
    lastAction = { id: executed, label: 'encore', detail: 'The last chorus ends.' };
    steps.push({
      stepIndex: steps.length,
      activeSpan: null,
      narration: lastAction.detail,
      output,
      machineState: snapshot(),
      isHalted: true,
    });
  } catch (error) {
    if (error instanceof RockStepLimit) {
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
      const message = error instanceof Error ? error.message : 'The song stopped.';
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
