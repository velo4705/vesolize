import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export interface ThueRuleView {
  index: number;
  lhs: string;
  rhs: string;
}

export interface ThueAction {
  id: number;
  label: string;
  detail: string;
}

export interface ThueMachineState {
  data: string;
  rules: ThueRuleView[];
  activeRule: number | null;
  matchStart: number | null;
  matchLength: number | null;
  generation: number;
  lastAction: ThueAction | null;
  halted: boolean;
}

interface ThueRule extends ThueRuleView {
  span: TokenSpan;
}

const MAX_DATA_LENGTH = 20000;

function parseProgram(code: string): {
  rules?: ThueRule[];
  data?: string;
  error?: string;
  span?: TokenSpan;
} {
  const lines = code.split('\n');
  const separator = lines.findIndex((line) => line.trim() === '::=');
  if (separator === -1) {
    return {
      error: 'Add a line containing exactly ::= between the rules and the data.',
      span: { from: 0, to: code.length },
    };
  }

  const rules: ThueRule[] = [];
  let offset = 0;
  for (let index = 0; index < separator; index += 1) {
    const raw = lines[index];
    const span = { from: offset, to: offset + raw.length };
    offset += raw.length + 1;
    if (!raw.trim()) continue;
    const ruleIndex = raw.indexOf('::=');
    if (ruleIndex === -1) {
      return { error: `Rule line ${index + 1} needs ::= between the left and right sides.`, span };
    }
    const lhs = raw.slice(0, ruleIndex);
    const rhs = raw.slice(ruleIndex + 3);
    if (!lhs) {
      return { error: 'A Thue rule cannot have an empty left side.', span };
    }
    rules.push({ index: rules.length, lhs, rhs, span });
  }

  const data = lines.slice(separator + 1).join('\n');
  return { rules, data };
}

export function compileThueTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<ThueMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const parsed = parseProgram(code);

  if (parsed.error || !parsed.rules || parsed.data === undefined) {
    return [
      {
        stepIndex: 0,
        activeSpan: parsed.span ?? null,
        narration: `I can't run this yet: ${parsed.error ?? 'unknown Thue error'}`,
        output: '',
        machineState: {
          data: '',
          rules: [],
          activeRule: null,
          matchStart: null,
          matchLength: null,
          generation: 0,
          lastAction: null,
          halted: false,
        },
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  const rules = parsed.rules;
  let data = parsed.data;
  let activeRule: number | null = null;
  let matchStart: number | null = null;
  let matchLength: number | null = null;
  let generation = 0;
  let lastAction: ThueAction | null = null;
  let halted = false;
  let output = '';
  let executed = 0;

  const ruleViews = (): ThueRuleView[] =>
    rules.map((rule) => ({ index: rule.index, lhs: rule.lhs, rhs: rule.rhs }));

  const snapshot = (): ThueMachineState => ({
    data,
    rules: ruleViews(),
    activeRule,
    matchStart,
    matchLength,
    generation,
    lastAction,
    halted,
  });

  const steps: ExecutionStep<ThueMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration: `The data string starts at ${JSON.stringify(data)} with ${rules.length} rule${rules.length === 1 ? '' : 's'}.`,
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

  while (!halted && executed < limit) {
    let chosen: { rule: ThueRule; at: number } | null = null;

    outer: for (let at = 0; at < data.length; at += 1) {
      for (const rule of rules) {
        if (data.startsWith(rule.lhs, at)) {
          chosen = { rule, at };
          break outer;
        }
      }
    }

    if (!chosen) {
      halted = true;
      lastAction = {
        id: executed,
        label: 'halt',
        detail: 'No rule matches, so the program halts.',
      };
      pushStep(null, lastAction.detail, { isHalted: true });
      break;
    }

    const { rule, at } = chosen;
    activeRule = rule.index;
    matchStart = at;
    matchLength = rule.lhs.length;
    const prints = rule.rhs.startsWith('~');
    const replacement = prints ? '' : rule.rhs;
    if (prints) output += rule.rhs.slice(1);
    data = `${data.slice(0, at)}${replacement}${data.slice(at + rule.lhs.length)}`;
    generation += 1;

    lastAction = {
      id: executed,
      label: prints ? 'print' : `rule ${rule.index}`,
      detail: `${JSON.stringify(rule.lhs)} at ${at} becomes ${
        prints ? `print ${JSON.stringify(rule.rhs.slice(1))}` : JSON.stringify(rule.rhs)
      }.`,
    };

    if (data.length > MAX_DATA_LENGTH) {
      halted = true;
      const message = `The data string grew past ${MAX_DATA_LENGTH.toLocaleString()} characters, so the trace stops.`;
      pushStep(rule.span, message, { isHalted: true, error: message });
      break;
    }

    pushStep(rule.span, lastAction.detail);
    executed += 1;
  }

  if (!halted && executed >= limit) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true, error: message });
  }

  return steps;
}
