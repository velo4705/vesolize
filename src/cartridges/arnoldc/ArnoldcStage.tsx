import { Terminal } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { ArnoldMachineState } from './interpreter';

interface ArnoldcStageProps {
  state: ArnoldMachineState;
  output: string;
}

export function ArnoldcStage({ state, output }: ArnoldcStageProps) {
  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction ? `Last action: ${state.lastAction.label}` : 'Action script idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
        <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">pc {state.pc}</span>
      </div>

      <section className="border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Chopper accumulator</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            {state.chopperVar ? `staging ${state.chopperVar}` : 'idle'}
          </span>
        </div>
        <div className="mt-2 flex items-end gap-3">
          <div className="font-mono text-4xl font-semibold tabular-nums text-signal">
            {state.accumulator}
          </div>
          <div className="pb-1 text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            {state.chopperVar ? `will assign to ${state.chopperVar}` : 'waiting for GET TO THE CHOPPER'}
          </div>
        </div>
      </section>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-[minmax(0,1fr)_240px]">
        <section className="flex min-h-[200px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Variable board</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
              {state.variables.length} declared
            </span>
          </div>

          <div className="mt-2 grid min-h-0 flex-1 auto-rows-min grid-cols-2 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-3">
            {state.variables.length === 0 ? (
              <div className="col-span-full flex items-center justify-center border border-dashed border-line px-4 py-8 text-[13px] min-[1700px]:text-[15px] text-ink-faint">
                No variables declared yet.
              </div>
            ) : (
              state.variables.map((variable) => (
                <div
                  key={variable.name}
                  className={cn(
                    'flex min-h-16 flex-col justify-center border px-2 py-1.5',
                    state.chopperVar === variable.name
                      ? 'border-signal bg-signal-soft text-signal'
                      : 'border-line bg-paper text-ink',
                  )}
                >
                  <span className="truncate text-[11px] min-[1700px]:text-[13px] text-ink-faint">{variable.name}</span>
                  <span className="font-mono text-lg font-semibold tabular-nums">
                    {variable.value}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="flex min-h-[150px] flex-col border border-line bg-console p-2.5">
          <div className="flex items-center gap-2 border-b border-console-text/15 pb-1.5">
            <Terminal className="h-3 w-3 text-console-text/55" />
            <span className="text-[12px] min-[1700px]:text-[14px] text-console-text/65">Dramatic console</span>
          </div>
          <div className="mt-1.5 min-h-0 flex-1 overflow-y-auto">
            {output ? (
              <pre className="whitespace-pre-wrap break-words font-mono text-[11px] min-[1700px]:text-[13px] leading-5 text-console-text">
                {output}
              </pre>
            ) : (
              <span className="font-sans text-[13px] min-[1700px]:text-[15px] text-console-text/55">
                TALK TO THE HAND writes here.
              </span>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
