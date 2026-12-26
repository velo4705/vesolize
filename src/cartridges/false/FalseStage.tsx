import { Layers } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { FalseMachineState } from './interpreter';

interface FalseStageProps {
  state: FalseMachineState;
  output: string;
}

export function FalseStage({ state }: FalseStageProps) {
  const reversed = [...state.stack].reverse();
  const setVariables = state.variables.filter((variable) => variable.kind !== 'empty');

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction ? `Last op: ${state.lastAction.label}` : 'FALSE machine idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
        <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">block depth {state.depth}</span>
      </div>

      <div className="grid grid-cols-3 gap-px border border-line bg-line">
        {[
          ['stack', `${state.stack.length}`],
          ['variables', `${setVariables.length} / 26`],
          ['block depth', `${state.depth}`],
        ].map(([label, value]) => (
          <div key={label} className="bg-panel px-2.5 py-2">
            <div className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">{label}</div>
            <div className="mt-0.5 font-mono text-[12px] min-[1700px]:text-[14px] text-ink">{value}</div>
          </div>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-[minmax(0,1fr)_250px]">
        <section className="flex min-h-[240px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <Layers className="h-3.5 w-3.5 text-ink-faint" />
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Data stack</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">top first</span>
          </div>

          <div className="mt-2 flex min-h-0 flex-1 flex-col justify-end gap-1.5 overflow-y-auto pr-1">
            {reversed.length === 0 ? (
              <div className="m-auto border border-dashed border-line px-5 py-6 text-center text-[13px] min-[1700px]:text-[15px] text-ink-faint">
                The stack is empty.
              </div>
            ) : (
              reversed.map((value, index) => (
                <div
                  key={`${index}-${value.kind}-${value.kind === 'number' ? value.value : value.size}`}
                  className={cn(
                    'animate-stack-drop flex items-center gap-2 border px-2.5 py-2',
                    index === 0
                      ? 'border-signal bg-signal text-panel'
                      : value.kind === 'block'
                        ? 'border-blueprint bg-blueprint/5 text-blueprint'
                        : 'border-line bg-paper text-ink',
                  )}
                >
                  <span
                    className={cn(
                      'w-8 text-[11px] min-[1700px]:text-[13px]',
                      index === 0 ? 'text-panel' : 'text-ink-faint',
                    )}
                  >
                    {index === 0 ? 'top' : index}
                  </span>
                  {value.kind === 'number' ? (
                    <span className="font-mono text-base font-semibold tabular-nums">
                      {value.value}
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 text-[12px] min-[1700px]:text-[14px]">
                      <span>[λ]</span>
                      <span className="text-[11px] min-[1700px]:text-[13px] opacity-70">{value.size} ops</span>
                    </span>
                  )}
                </div>
              ))
            )}
          </div>
        </section>

        <section className="flex min-h-[220px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Variables</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">a to z</span>
          </div>

          <div className="mt-2 grid min-h-0 flex-1 grid-cols-4 gap-1 overflow-y-auto sm:grid-cols-5 md:grid-cols-4">
            {state.variables.map((variable) => (
              <div
                key={variable.name}
                className={cn(
                  'flex min-h-10 flex-col items-center justify-center border px-1 py-1',
                  variable.kind === 'empty'
                    ? 'border-line bg-panel text-ink-faint'
                    : variable.kind === 'block'
                      ? 'border-blueprint bg-blueprint/5 text-blueprint'
                      : 'border-line bg-paper text-ink',
                )}
                title={variable.name}
              >
                <span className="text-[11px] min-[1700px]:text-[13px] opacity-70">{variable.name}</span>
                <span className="font-mono text-[11px] min-[1700px]:text-[13px]">
                  {variable.kind === 'empty'
                    ? '·'
                    : variable.kind === 'block'
                      ? '[λ]'
                      : variable.value}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
