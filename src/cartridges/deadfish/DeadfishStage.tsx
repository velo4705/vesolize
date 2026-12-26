import { Gauge, History } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { DeadfishMachineState } from './interpreter';

interface DeadfishStageProps {
  state: DeadfishMachineState;
  output: string;
}

export function DeadfishStage({ state }: DeadfishStageProps) {
  const value = state.accumulator;
  const clamped = Math.min(256, Math.max(-1, value));
  const markerPercent = ((clamped + 1) / 257) * 100;
  const outsideResetWindow = value > 256;
  const hex = `0x${value.toString(16).toUpperCase()}`;
  const newestFirst = [...state.history].reverse();

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction ? `Last action: ${state.lastAction.char}` : 'Accumulator idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
      </div>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <section className="flex min-h-[240px] flex-col border border-line bg-panel p-3">
          <div className="flex items-center gap-2">
            <Gauge className="h-3.5 w-3.5 text-ink-faint" />
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Accumulator</span>
            <span className="ml-auto font-mono text-[10px] text-ink-faint">{hex}</span>
          </div>

          <div className="flex flex-1 flex-col items-center justify-center py-5">
            <div className="font-mono text-6xl font-semibold tabular-nums text-signal sm:text-7xl">
              {value}
            </div>
            <div className="mt-1 text-[13px] min-[1700px]:text-[15px] text-ink-soft">current value</div>
          </div>

          <div>
            <div className="relative h-3">
              <div className="absolute inset-x-0 top-1/2 h-px bg-line-strong" />
              <div className="absolute left-0 top-1/2 h-2 w-px -translate-y-1/2 bg-ink" />
              <div className="absolute right-0 top-1/2 h-2 w-px -translate-y-1/2 bg-ink" />
              <div
                className="absolute top-1/2 h-3 w-1.5 -translate-x-1/2 -translate-y-1/2 bg-signal"
                style={{ left: `${markerPercent}%` }}
              />
            </div>
            <div className="mt-1 flex justify-between text-[12px] min-[1700px]:text-[14px] text-ink-faint">
              <span>-1 resets</span>
              <span className={outsideResetWindow ? 'text-signal' : undefined}>
                {outsideResetWindow ? 'outside reset window' : 'reset window'}
              </span>
              <span>256 resets</span>
            </div>
          </div>
        </section>

        <section className="flex min-h-[180px] flex-col border border-line bg-panel p-3">
          <div className="flex items-center gap-2">
            <History className="h-3.5 w-3.5 text-ink-faint" />
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Recent values</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
              {state.history.length} kept
            </span>
          </div>

          <div className="mt-2 min-h-0 flex-1 overflow-y-auto pr-1">
            <div className="flex min-h-full flex-col justify-center gap-1">
              {newestFirst.map((entry, index) => (
                <div
                  key={`${state.history.length - index}-${entry}`}
                  className={cn(
                    'flex items-center gap-2 border px-2 py-1.5 font-mono text-[11px] min-[1700px]:text-[13px]',
                    index === 0
                      ? 'border-signal bg-signal text-panel'
                      : 'border-line bg-paper text-ink-soft',
                  )}
                >
                  <span
                    className={cn(
                      'w-4 text-[11px] min-[1700px]:text-[13px]',
                      index === 0 ? 'text-panel' : 'text-ink-faint',
                    )}
                  >
                    {index === 0 ? 'now' : `-${index}`}
                  </span>
                  <span className="tabular-nums">{entry}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="mt-2 border-t border-line pt-1.5 text-[12px] min-[1700px]:text-[14px] leading-4 text-ink-faint">
            The newest value is at the top. A value of -1 or 256 resets to 0 after the command.
          </p>
        </section>
      </div>
    </div>
  );
}
