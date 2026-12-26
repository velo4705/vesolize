import { Layers, Terminal } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { GrassMachineState } from './interpreter';

interface GrassStageProps {
  state: GrassMachineState;
  output: string;
}

export function GrassStage({ state, output }: GrassStageProps) {
  const frames = [...state.frames].reverse();

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction?.detail ?? 'Grass machine idle'}
        </span>
        <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
          {state.frames.length} frame{state.frames.length === 1 ? '' : 's'}
        </span>
      </div>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <section className="flex min-h-[200px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <Layers className="h-3.5 w-3.5 text-ink-faint" />
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Closure environment stack</span>
          </div>

          <div className="mt-2 flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto pr-1">
            {frames.length === 0 ? (
              <div className="m-auto border border-dashed border-line px-4 py-5 text-center text-[12px] min-[1700px]:text-[14px] text-ink-faint">
                No active frame. Running a chunk opens one.
              </div>
            ) : (
              frames.map((frame, index) => (
                <div
                  key={`${frame.label}-${index}`}
                  className={cn(
                    'border px-2 py-1.5',
                    index === 0
                      ? 'border-signal bg-signal-soft text-signal'
                      : 'border-line bg-paper text-ink-soft',
                  )}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] min-[1700px]:text-[14px] font-medium">{frame.label}</span>
                    <span className="ml-auto text-[11px] min-[1700px]:text-[13px]">arity {frame.arity}</span>
                  </div>
                  <div className="text-[11px] min-[1700px]:text-[13px] text-ink-faint">env size {frame.envSize}</div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="flex min-h-[200px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">De Bruijn environment</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
              {state.currentIndex === null ? 'no pointer' : `#${state.currentIndex}`}
            </span>
          </div>

          <div className="mt-2 min-h-0 flex-1 space-y-1 overflow-y-auto pr-1">
            {state.environment.length === 0 ? (
              <div className="flex h-full items-center justify-center border border-dashed border-line text-[12px] min-[1700px]:text-[14px] text-ink-faint">
                No environment entries yet.
              </div>
            ) : (
              state.environment.map((entry) => (
                <div
                  key={entry.index}
                  className={cn(
                    'flex items-center gap-2 border px-2 py-1 font-mono text-[10px]',
                    state.currentIndex === entry.index
                      ? 'border-signal bg-signal-soft text-signal'
                      : 'border-line bg-paper text-ink-soft',
                  )}
                >
                  <span className="w-6 text-[11px] min-[1700px]:text-[13px] text-ink-faint">#{entry.index}</span>
                  <span className="truncate">{entry.value}</span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <section className="flex min-h-[120px] flex-1 flex-col border border-line bg-console p-2.5">
        <div className="flex items-center gap-2 border-b border-console-text/15 pb-1.5">
          <Terminal className="h-3 w-3 text-console-text/55" />
          <span className="text-[12px] min-[1700px]:text-[14px] text-console-text/65">Character emissions</span>
        </div>
        <div className="mt-1.5 min-h-0 flex-1 overflow-y-auto">
          {output ? (
            <pre className="whitespace-pre-wrap break-words font-mono text-[12px] min-[1700px]:text-[14px] leading-5 text-console-text">
              {output}
            </pre>
          ) : (
            <span className="text-[13px] min-[1700px]:text-[15px] text-console-text/55">
              Out(...) writes characters here.
            </span>
          )}
        </div>
      </section>
    </div>
  );
}
