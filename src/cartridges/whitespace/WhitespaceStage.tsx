import { Database, Layers } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { WhitespaceMachineState } from './interpreter';

interface WhitespaceStageProps {
  state: WhitespaceMachineState;
  output: string;
}

export function WhitespaceStage({ state }: WhitespaceStageProps) {
  const reversedStack = [...state.stack].reverse();

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction ? `Last action: ${state.lastAction.label}` : 'Whitespace machine idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
        {[
          ['pc', `${state.pc}`],
          ['stack', `${state.stack.length}`],
          ['heap', `${state.heap.length}`],
          ['calls', `${state.callStack.length}`],
        ].map(([label, value]) => (
          <div key={label} className="bg-panel px-2.5 py-2">
            <div className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">{label}</div>
            <div className="mt-0.5 font-mono text-[12px] min-[1700px]:text-[14px] text-ink">{value}</div>
          </div>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-2">
        <section className="flex min-h-[240px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <Layers className="h-3.5 w-3.5 text-ink-faint" />
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">LIFO stack</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
              top first
            </span>
          </div>

          <div className="mt-2 flex min-h-0 flex-1 flex-col justify-end gap-1.5 overflow-y-auto pr-1">
            {reversedStack.length === 0 ? (
              <div className="m-auto border border-dashed border-line px-5 py-6 text-center text-[13px] min-[1700px]:text-[15px] text-ink-faint">
                The stack is empty.
              </div>
            ) : (
              reversedStack.map((value, index) => (
                <div
                  key={`${index}-${value}`}
                  className={cn(
                    'animate-stack-drop flex items-center gap-2.5 border px-2.5 py-2',
                    index === 0
                      ? 'border-signal bg-signal text-panel'
                      : 'border-line-strong bg-paper text-ink',
                  )}
                >
                  <span
                    className={cn(
                      'w-4 font-mono text-[9px]',
                      index === 0 ? 'text-panel' : 'text-ink-faint',
                    )}
                  >
                    {index === 0 ? 'top' : index}
                  </span>
                  <span className="font-mono text-base font-semibold tabular-nums">
                    {value}
                  </span>
                </div>
              ))
            )}
          </div>

          <div className="mt-1 h-1 bg-ink" />
        </section>

        <section className="flex min-h-[240px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <Database className="h-3.5 w-3.5 text-ink-faint" />
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Heap table</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
              address to value
            </span>
          </div>

          <div className="mt-2 min-h-0 flex-1 overflow-y-auto">
            {state.heap.length === 0 ? (
              <div className="flex h-full items-center justify-center border border-dashed border-line px-5 py-6 text-center text-[13px] min-[1700px]:text-[15px] text-ink-faint">
                No heap values stored.
              </div>
            ) : (
              <div className="border border-line">
                <div className="grid grid-cols-2 border-b border-line bg-paper px-2 py-1 text-[11px] min-[1700px]:text-[13px] text-ink-faint">
                  <span>address</span>
                  <span className="text-right">value</span>
                </div>
                {state.heap.map(([address, value], index) => (
                  <div
                    key={`${address}-${value}`}
                    className={cn(
                      'grid grid-cols-2 px-2 py-1.5 font-mono text-[11px] min-[1700px]:text-[13px]',
                      index === state.heap.length - 1
                        ? 'bg-signal-soft text-signal'
                        : 'border-b border-line text-ink-soft last:border-b-0',
                    )}
                  >
                    <span>{address}</span>
                    <span className="text-right tabular-nums">{value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <p className="mt-1.5 border-t border-line pt-1.5 text-[12px] min-[1700px]:text-[14px] leading-4 text-ink-faint">
            STORE pops a value and an address. RETRIEVE pops an address and pushes its value.
          </p>
        </section>
      </div>
    </div>
  );
}
