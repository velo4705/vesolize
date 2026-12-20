import { describe, expect, it } from 'vitest';
import { cartridges } from '../cartridges';
import type { ExecutionStep, SubCartridge } from '../types/cartridge';
import { compileWithVariant } from '../utils/cartridgeVariants';

const TRACE_CAP = 1500;
const SAFETY_CAP = 400;

function runTrace(
  family: (typeof cartridges)[number],
  sub: SubCartridge<unknown> | null,
  code: string,
  input = '',
  maxSteps = TRACE_CAP,
): ExecutionStep<unknown>[] {
  let steps: ExecutionStep<unknown>[] = [];
  expect(() => {
    steps = compileWithVariant(family, sub, code, input, maxSteps);
  }).not.toThrow();
  expect(steps.length).toBeGreaterThan(0);

  for (const step of steps) {
    expect(typeof step.narration).toBe('string');
    expect(step.narration.trim().length).toBeGreaterThan(0);
    if (step.activeSpan) {
      expect(step.activeSpan.from).toBeGreaterThanOrEqual(0);
      expect(step.activeSpan.to).toBeGreaterThanOrEqual(step.activeSpan.from);
      expect(step.activeSpan.to).toBeLessThanOrEqual(code.length);
    }
  }

  return steps;
}

describe('all cartridge families', () => {
  for (const family of cartridges) {
    describe(family.id, () => {
      const variants = [null, ...(family.subCartridges ?? [])];

      for (const sub of variants) {
        const variantName = sub?.id ?? 'base';

        it(
          `${variantName}: every example and cheat-sheet snippet compiles`,
          () => {
            for (const example of sub?.examples ?? family.examples) {
              runTrace(family, sub, example.code, example.input);
            }
            for (const cheat of sub?.cheatSheet ?? family.cheatSheet) {
              runTrace(family, sub, cheat.trySnippet, cheat.tryInput);
            }
          },
          30_000,
        );

        it(
          `${variantName}: empty and gibberish input fail gracefully`,
          () => {
            runTrace(family, sub, '', '', SAFETY_CAP);
            runTrace(family, sub, 'asdfghjkl', '', SAFETY_CAP);
          },
          30_000,
        );
      }
    });
  }
});
