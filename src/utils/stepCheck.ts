import type { ExecutionStep } from '../types/cartridge';

export interface StepCheckItem {
  id: 'index' | 'token' | 'output' | 'state' | 'halt';
  label: string;
  ok: boolean;
  detail: string;
}

export interface StepCheckResult {
  ok: boolean;
  items: StepCheckItem[];
  passed: number;
  total: number;
  token: string | null;
  outputDelta: number;
}

export interface TraceCheckResult {
  ok: boolean;
  valid: number;
  total: number;
}

export function checkStep(
  steps: ExecutionStep<unknown>[],
  index: number,
  code: string,
): StepCheckResult {
  const step = steps[index];

  if (!step) {
    return {
      ok: false,
      items: [
        {
          id: 'index',
          label: 'index',
          ok: false,
          detail: 'step is missing',
        },
      ],
      passed: 0,
      total: 1,
      token: null,
      outputDelta: 0,
    };
  }

  const previous = index > 0 ? steps[index - 1] : undefined;
  const span = step.activeSpan;
  const spanInBounds =
    !span || (span.from >= 0 && span.to <= code.length && span.to > span.from);
  const token = span && spanInBounds ? code.slice(span.from, span.to) : null;
  const outputOk = !previous || step.output.startsWith(previous.output);
  const outputDelta = previous
    ? step.output.length - previous.output.length
    : step.output.length;
  const stateOk = step.machineState !== undefined && step.machineState !== null;
  const haltOk = !step.error || step.isHalted === true;

  const items: StepCheckItem[] = [
    {
      id: 'index',
      label: 'index',
      ok: step.stepIndex === index,
      detail:
        step.stepIndex === index ? `step ${index}` : `expected ${index}, got ${step.stepIndex}`,
    },
    {
      id: 'token',
      label: 'token',
      ok: spanInBounds,
      detail: !span
        ? 'machine tick'
        : spanInBounds
          ? `${JSON.stringify(token)} at ${span.from} to ${span.to}`
          : 'span is outside the source',
    },
    {
      id: 'output',
      label: 'output',
      ok: outputOk,
      detail: outputOk
        ? outputDelta === 0
          ? 'no new output'
          : `${outputDelta > 0 ? '+' : ''}${outputDelta} chars`
        : 'output is not cumulative',
    },
    {
      id: 'state',
      label: 'state',
      ok: stateOk,
      detail: stateOk ? 'snapshot present' : 'snapshot missing',
    },
    {
      id: 'halt',
      label: 'halt',
      ok: haltOk,
      detail: haltOk ? (step.error ? 'error is marked halted' : 'consistent') : 'error without halt',
    },
  ];

  const passed = items.filter((item) => item.ok).length;

  return {
    ok: passed === items.length,
    items,
    passed,
    total: items.length,
    token,
    outputDelta,
  };
}

export function checkTrace(
  steps: ExecutionStep<unknown>[],
  code: string,
): TraceCheckResult {
  let valid = 0;

  for (let index = 0; index < steps.length; index += 1) {
    if (checkStep(steps, index, code).ok) valid += 1;
  }

  return { ok: valid === steps.length, valid, total: steps.length };
}
