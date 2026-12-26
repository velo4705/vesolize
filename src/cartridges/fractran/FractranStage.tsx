import { cn } from '../../utils/cn';
import type { FractranMachineState } from './interpreter';

interface FractranStageProps {
  state: FractranMachineState;
  output: string;
}

export function FractranStage({ state }: FractranStageProps) {
  const changes = new Map(
    (state.lastAction?.changes ?? []).map((change) => [change.prime, change]),
  );
  const powers = state.registers
    .map((register) => `${register.prime}^${register.exponent}`)
    .join(' × ');

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction ? `Last step: ${state.lastAction.label}` : 'Fractran machine idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
        <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">step {state.step}</span>
      </div>

      <section className="border border-line bg-panel p-2.5">
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">N</span>
          <span className="font-mono text-2xl font-semibold tabular-nums text-signal">
            {state.n}
          </span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">current integer</span>
        </div>
        <div className="mt-1 border-t border-line pt-1 font-mono text-[11px] min-[1700px]:text-[13px] text-ink-soft">
          {powers || '1'}
        </div>
      </section>

      <section className="border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Fractions</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            first applicable fraction runs
          </span>
        </div>
        <div className="mt-1.5 flex flex-wrap gap-1">
          {state.fractions.map((fraction, index) => (
            <span
              key={`${fraction}-${index}`}
              className={cn(
                'border px-2 py-1 font-mono text-[11px] min-[1700px]:text-[13px]',
                state.activeFraction === index
                  ? 'border-signal bg-signal text-panel'
                  : 'border-line bg-paper text-ink-soft',
              )}
            >
              {fraction}
            </span>
          ))}
        </div>
      </section>

      <section className="flex min-h-[220px] flex-1 flex-col border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Prime registers</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            exponent of each prime
          </span>
        </div>

        <div className="mt-2 grid min-h-0 flex-1 auto-rows-[minmax(70px,1fr)] grid-cols-[repeat(auto-fill,minmax(86px,1fr))] gap-px border border-line bg-line">
          {state.registers.length === 0 ? (
            <div className="col-span-full flex items-center justify-center bg-paper p-5 text-[13px] min-[1700px]:text-[15px] text-ink-faint">
              No prime registers yet.
            </div>
          ) : (
            state.registers.map((register) => {
              const change = changes.get(register.prime);
              const increased = change ? change.after > change.before : false;
              const decreased = change ? change.after < change.before : false;
              return (
                <div
                  key={register.prime}
                  className={cn(
                    'flex flex-col items-center justify-center bg-paper px-2 py-2',
                    increased
                      ? 'border border-moss text-moss'
                      : decreased
                        ? 'border border-signal text-signal'
                        : 'text-ink',
                  )}
                >
                  <div className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">
                    prime {register.prime}
                  </div>
                  <div className="mt-1 font-mono text-2xl font-semibold tabular-nums">
                    {register.exponent}
                  </div>
                  <div className="mt-0.5 h-3 text-[11px] min-[1700px]:text-[13px]">
                    {change ? `${change.before} to ${change.after}` : 'stable'}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <p className="mt-1.5 border-t border-line pt-1.5 text-[12px] min-[1700px]:text-[14px] leading-4 text-ink-faint">
          Each prime is an independent register. Multiplying by a fraction adds its numerator
          exponents and removes its denominator exponents.
        </p>
      </section>
    </div>
  );
}
