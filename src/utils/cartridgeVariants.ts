import type {
  AnyLanguageCartridge,
  CodeExample,
  ExecutionStep,
  SpanMap,
  SubCartridge,
  TokenSpan,
} from '../types/cartridge';

export function findSubCartridge(
  family: AnyLanguageCartridge,
  subId: string | null | undefined,
): SubCartridge<unknown> | null {
  if (!subId) return null;
  return family.subCartridges?.find((sub) => sub.id === subId) ?? null;
}

export function defaultSubCartridge(family: AnyLanguageCartridge): SubCartridge<unknown> | null {
  return family.subCartridges?.[0] ?? null;
}

export function examplesFor(family: AnyLanguageCartridge, sub: SubCartridge<unknown> | null): CodeExample[] {
  return sub?.examples ?? family.examples;
}

export function variantDisplayCartridge(
  family: AnyLanguageCartridge,
  sub: SubCartridge<unknown> | null,
): AnyLanguageCartridge {
  if (!sub) return family;
  return {
    ...family,
    name: `${family.name} / ${sub.name}`,
    summary: sub.summary,
    dsaTakeaway: sub.dsaTakeaway ?? family.dsaTakeaway,
    cheatSheet: sub.cheatSheet,
    examples: sub.examples,
    concepts: sub.concepts ?? family.concepts,
  };
}

function clampSpan(span: TokenSpan, limit: number): TokenSpan {
  const from = Math.max(0, Math.min(span.from, limit));
  const to = Math.max(from, Math.min(span.to, limit));
  return { from, to };
}

function mapSpan(span: TokenSpan | null, spanMap: SpanMap, originalLength: number): TokenSpan | null {
  if (!span) return null;
  if (!Array.isArray(spanMap)) return clampSpan(spanMap, originalLength);

  const from = Math.max(0, Math.min(span.from, spanMap.length));
  const to = Math.max(from, Math.min(span.to, spanMap.length));
  const mapped: TokenSpan[] = [];
  for (let index = from; index < to; index += 1) {
    const entry = spanMap[index];
    if (entry) mapped.push(entry);
  }
  if (mapped.length === 0) return null;
  return {
    from: Math.min(...mapped.map((entry) => entry.from)),
    to: Math.max(...mapped.map((entry) => entry.to)),
  };
}

export function remapTraceSpans(
  trace: ExecutionStep<unknown>[],
  spanMap: SpanMap,
  originalLength: number,
): ExecutionStep<unknown>[] {
  return trace.map((step) => ({
    ...step,
    activeSpan: mapSpan(step.activeSpan, spanMap, originalLength),
  }));
}

export function compileWithVariant(
  family: AnyLanguageCartridge,
  sub: SubCartridge<unknown> | null,
  code: string,
  input?: string,
  maxSteps?: number,
): ExecutionStep<unknown>[] {
  if (sub?.compileTrace) return sub.compileTrace(code, input, maxSteps);

  if (sub?.transpileToBase) {
    try {
      const { baseCode, spanMap } = sub.transpileToBase(code);
      const baseTrace = family.compileTrace(baseCode, input, maxSteps);
      return remapTraceSpans(baseTrace, spanMap, code.length);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'The variant could not transpile.';
      const fallback = family.compileTrace('', input, 1)[0];
      return [
        {
          ...fallback,
          stepIndex: 0,
          activeSpan: null,
          narration: `Variant error: ${message}`,
          output: '',
          isHalted: true,
          error: message,
        },
      ];
    }
  }

  return family.compileTrace(code, input, maxSteps);
}
