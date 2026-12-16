import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export interface IntercalVariableView {
  name: string;
  value: number;
}

export interface IntercalPoliteness {
  please: number;
  total: number;
  ratio: number;
  valid: boolean;
}

export interface IntercalBitwise {
  kind: 'mingle' | 'select';
  a: number;
  b: number;
  result: number;
}

export interface IntercalAction {
  id: number;
  label: string;
  detail: string;
}

export interface IntercalMachineState {
  variables: IntercalVariableView[];
  politeness: IntercalPoliteness;
  lastBitwise: IntercalBitwise | null;
  lastAction: IntercalAction | null;
  halted: boolean;
}

const POLITE_MIN = 1 / 5;
const POLITE_MAX = 1 / 3;

type IntercalInstruction =
  | { kind: 'assign'; target: string; expression: string; span: TokenSpan; line: string }
  | { kind: 'read-out'; variable: string; span: TokenSpan; line: string }
  | { kind: 'give-up'; span: TokenSpan; line: string };

interface ParsedIntercal {
  variables: string[];
  instructions: IntercalInstruction[];
  politeness: IntercalPoliteness;
  error?: string;
  span?: TokenSpan;
}

function mingle(a: number, b: number): number {
  let result = 0;
  for (let index = 0; index < 8; index += 1) {
    const shift = 7 - index;
    const aBit = (a >> shift) & 1;
    const bBit = (b >> shift) & 1;
    result |= aBit << (15 - index * 2);
    result |= bBit << (14 - index * 2);
  }
  return result & 0xffff;
}

function select(a: number, b: number): number {
  return a & b & 0xffff;
}

export function toRoman(value: number): string {
  let number = Math.max(0, Math.trunc(value));
  if (number === 0) return 'N';
  const table: Array<[number, string]> = [
    [1000, 'M'],
    [900, 'CM'],
    [500, 'D'],
    [400, 'CD'],
    [100, 'C'],
    [90, 'XC'],
    [50, 'L'],
    [40, 'XL'],
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ];
  let result = '';
  for (const [amount, numeral] of table) {
    while (number >= amount) {
      result += numeral;
      number -= amount;
    }
  }
  return result;
}

function variableName(text: string): string | null {
  const match = text.match(/^\.(\d+)$/);
  return match ? `.${match[1]}` : null;
}

function evaluateExpression(
  text: string,
  variables: Map<string, number>,
): { value: number; bitwise: IntercalBitwise | null } {
  const tokens = text.trim().split(/\s+/);
  let index = 0;
  let lastBitwise: IntercalBitwise | null = null;

  const parseValue = (): number => {
    const token = tokens[index];
    if (!token) throw new Error('The expression ended early.');
    index += 1;

    if (token.startsWith('#')) {
      const value = Number(token.slice(1));
      if (!Number.isFinite(value)) throw new Error(`Bad constant ${token}.`);
      return value & 0xffff;
    }

    const variable = variableName(token);
    if (variable) {
      if (!variables.has(variable)) throw new Error(`Unknown variable ${variable}.`);
      return variables.get(variable) ?? 0;
    }

    if (token === '$' || token === '~') {
      const left = parseValue();
      const right = parseValue();
      const result = token === '$' ? mingle(left, right) : select(left, right);
      lastBitwise = {
        kind: token === '$' ? 'mingle' : 'select',
        a: left,
        b: right,
        result,
      };
      return result;
    }

    throw new Error(`I don't know the value ${token}.`);
  };

  const value = parseValue();
  if (index < tokens.length) throw new Error(`Unexpected ${tokens[index]} after the expression.`);
  return { value, bitwise: lastBitwise };
}

function parseIntercal(code: string): ParsedIntercal {
  const variables = new Set<string>(['.1', '.2']);
  const instructions: IntercalInstruction[] = [];
  let please = 0;
  let total = 0;
  let offset = 0;

  for (const raw of code.split('\n')) {
    const span = { from: offset, to: offset + raw.length };
    offset += raw.length + 1;
    const line = raw.trim();
    if (!line) continue;
    total += 1;

    let working = line;
    if (/^PLEASE\b/i.test(working)) {
      please += 1;
      working = working.replace(/^PLEASE\b/i, '').trim();
    }

    if (!/^DO\b/i.test(working)) {
      return {
        variables: Array.from(variables),
        instructions,
        politeness: {
          please,
          total,
          ratio: total === 0 ? 0 : please / total,
          valid: false,
        },
        error: 'Every statement needs DO or PLEASE DO.',
        span,
      };
    }
    working = working.replace(/^DO\b/i, '').trim();

    if (/^GIVE UP$/i.test(working)) {
      instructions.push({ kind: 'give-up', span, line });
      continue;
    }

    const readOut = working.match(/^READ OUT\s+(\.\d+)$/i);
    if (readOut) {
      variables.add(readOut[1]);
      instructions.push({
        kind: 'read-out',
        variable: readOut[1],
        span,
        line,
      });
      continue;
    }

    const assign = working.match(/^(\.\d+)\s*<-\s*(.+)$/);
    if (assign) {
      variables.add(assign[1]);
      for (const match of assign[2].matchAll(/\.\d+/g)) variables.add(match[0]);
      instructions.push({
        kind: 'assign',
        target: assign[1],
        expression: assign[2],
        span,
        line,
      });
      continue;
    }

    return {
      variables: Array.from(variables),
      instructions,
      politeness: {
        please,
        total,
        ratio: total === 0 ? 0 : please / total,
        valid: false,
      },
      error: `I don't know the statement "${working}".`,
      span,
    };
  }

  const ratio = total === 0 ? 0 : please / total;
  const valid = total > 0 && ratio >= POLITE_MIN && ratio <= POLITE_MAX + 1e-9;

  return {
    variables: Array.from(variables),
    instructions,
    politeness: { please, total, ratio, valid },
  };
}

function emptyState(): IntercalMachineState {
  return {
    variables: [
      { name: '.1', value: 0 },
      { name: '.2', value: 0 },
    ],
    politeness: { please: 0, total: 0, ratio: 0, valid: false },
    lastBitwise: null,
    lastAction: null,
    halted: false,
  };
}

export function compileIntercalTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<IntercalMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const parsed = parseIntercal(code);

  if (parsed.error) {
    return [
      {
        stepIndex: 0,
        activeSpan: parsed.span ?? null,
        narration: `I can't run this yet: ${parsed.error}`,
        output: '',
        machineState: {
          ...emptyState(),
          variables: parsed.variables.map((name) => ({ name, value: 0 })),
          politeness: parsed.politeness,
        },
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  if (!parsed.politeness.valid) {
    const tooRude = parsed.politeness.ratio < POLITE_MIN;
    const message = tooRude
      ? `Too rude: ${parsed.politeness.please} of ${parsed.politeness.total} statements say PLEASE. The minimum is 20%.`
      : `Too polite: ${parsed.politeness.please} of ${parsed.politeness.total} statements say PLEASE. The maximum is 33%.`;
    const span =
      parsed.instructions.length > 0
        ? tooRude
          ? parsed.instructions[0].span
          : parsed.instructions[parsed.instructions.length - 1].span
        : null;
    return [
      {
        stepIndex: 0,
        activeSpan: span,
        narration: `The politeness rule rejects this program. ${message}`,
        output: '',
        machineState: {
          ...emptyState(),
          variables: parsed.variables.map((name) => ({ name, value: 0 })),
          politeness: parsed.politeness,
        },
        isHalted: true,
        error: message,
      },
    ];
  }

  const variables = new Map<string, number>(
    parsed.variables.map((name) => [name, 0]),
  );
  let politeness = parsed.politeness;
  let lastBitwise: IntercalBitwise | null = null;
  let lastAction: IntercalAction | null = null;
  let halted = false;
  let output = '';
  let executed = 0;

  const snapshot = (): IntercalMachineState => ({
    variables: Array.from(variables.entries()).map(([name, value]) => ({ name, value })),
    politeness: { ...politeness },
    lastBitwise: lastBitwise ? { ...lastBitwise } : null,
    lastAction,
    halted,
  });

  const steps: ExecutionStep<IntercalMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration: `${politeness.please} of ${politeness.total} statements are polite (${Math.round(politeness.ratio * 100)}%). The safe zone is 20% to 33%.`,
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

  for (const instruction of parsed.instructions) {
    if (executed >= limit) break;

    if (instruction.kind === 'assign') {
      const result = evaluateExpression(instruction.expression, variables);
      variables.set(instruction.target, result.value);
      if (result.bitwise) lastBitwise = result.bitwise;
      lastAction = {
        id: executed,
        label: `${instruction.target} <- ${result.value}`,
        detail: `${instruction.target} becomes ${result.value} (0x${result.value.toString(16).toUpperCase()}).`,
      };
      pushStep(instruction.span, lastAction.detail);
    } else if (instruction.kind === 'read-out') {
      const value = variables.get(instruction.variable) ?? 0;
      const roman = toRoman(value);
      output += `${roman}\n`;
      lastAction = {
        id: executed,
        label: `READ OUT ${instruction.variable}`,
        detail: `${value} in Roman numerals is ${roman}.`,
      };
      pushStep(instruction.span, lastAction.detail);
    } else {
      halted = true;
      lastAction = {
        id: executed,
        label: 'GIVE UP',
        detail: 'The program gives up and halts.',
      };
      pushStep(instruction.span, lastAction.detail, { isHalted: true });
    }

    executed += 1;
    if (halted) return steps;
  }

  if (executed >= limit) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true, error: message });
    return steps;
  }

  halted = true;
  pushStep(null, 'The program ran out of statements.', { isHalted: true });
  return steps;
}
