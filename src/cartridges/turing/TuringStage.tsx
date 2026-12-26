import { ArrowRight, Network } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { TuringMachineState } from './interpreter';

const WINDOW_SIZE = 21;
const HALF_WINDOW = Math.floor(WINDOW_SIZE / 2);

interface TuringStageProps {
  state: TuringMachineState;
  output: string;
}

export function TuringStage({ state }: TuringStageProps) {
  const tapes = state.tapes ?? [
    {
      tape: state.tape,
      head: state.head,
      minVisited: state.minVisited,
      maxVisited: state.maxVisited,
    },
  ];

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction ? `Last action: ${state.lastAction.label}` : 'Turing machine idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
      </div>

      <section className="flex min-h-[210px] flex-1 flex-col border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <Network className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">State graph</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            state {state.state}
          </span>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-1">
          {state.states.map((node, index) => (
            <div key={node} className="flex items-center gap-1">
              <div
                className={cn(
                  'border px-2 py-1 font-mono text-[10px]',
                  node === state.state
                    ? 'border-signal bg-signal-soft text-signal'
                    : node === state.haltState
                      ? 'border-line-strong bg-paper text-ink-soft'
                      : 'border-line bg-paper text-ink-faint',
                )}
              >
                {node}
              </div>
              {index < state.states.length - 1 && (
                <ArrowRight className="h-3 w-3 text-ink-faint" />
              )}
            </div>
          ))}
        </div>

        <div className="mt-2 min-h-0 flex-1 overflow-y-auto border-t border-line">
          {state.transitions.length === 0 ? (
            <p className="py-2 text-[13px] min-[1700px]:text-[15px] text-ink-faint">No transitions loaded.</p>
          ) : (
            state.transitions.map((transition, index) => {
              const active = state.lastTransitionIndex === index;
              return (
                <div
                  key={`${transition.from}-${transition.read}-${transition.to}-${index}`}
                  className={cn(
                    'flex flex-wrap items-center gap-1.5 border-b border-line py-1 text-[12px] min-[1700px]:text-[14px] last:border-b-0',
                    active ? 'bg-signal-soft text-signal' : 'text-ink-soft',
                  )}
                >
                  <span>{transition.from}</span>
                  <ArrowRight className="h-2.5 w-2.5" />
                  <span>
                    {transition.read}
                    {transition.read2 !== undefined ? `/${transition.read2}` : ''}
                  </span>
                  <span className="text-ink-faint">→</span>
                  <span>
                    {transition.write}
                    {transition.write2 !== undefined ? `/${transition.write2}` : ''}
                  </span>
                  <span className="text-ink-faint">
                    {transition.move}
                    {transition.move2 ?? ''}
                  </span>
                  <ArrowRight className="h-2.5 w-2.5" />
                  <span>{transition.to}</span>
                  {active && <span className="ml-auto text-[11px] min-[1700px]:text-[13px]">active</span>}
                </div>
              );
            })
          )}
        </div>
      </section>

      {tapes.map((tapeView, tapeIndex) => {
        const start = tapeView.head - HALF_WINDOW;
        const cells = Array.from({ length: WINDOW_SIZE }, (_, offset) => {
          const index = start + offset;
          return {
            index,
            symbol: tapeView.tape[index] ?? '_',
            visited: index >= tapeView.minVisited && index <= tapeView.maxVisited,
          };
        });

        return (
          <section key={tapeIndex} className="border border-line bg-panel p-2.5">
            <div className="flex items-center justify-between text-[12px] min-[1700px]:text-[14px] text-ink-soft">
              <span>{tapes.length > 1 ? `Symbolic tape ${tapeIndex + 1}` : 'Symbolic tape'}</span>
              <span className="text-ink-faint">
                head {tapeView.head}, visited {tapeView.minVisited} to {tapeView.maxVisited}
              </span>
            </div>

            <div className="mt-2 pb-1">
              <div className="w-full pt-7">
                <div className="relative">
                  <div
                    className="pointer-events-none absolute -top-6 left-0 w-[calc(100%/21)]"
                    style={{ transform: `translateX(${HALF_WINDOW * 100}%)` }}
                  >
                    <div className="flex flex-col items-center">
                      <span className="text-[11px] min-[1700px]:text-[13px] leading-none text-signal">head</span>
                      <span className="mt-1 h-2.5 w-px bg-signal" />
                      <span className="-mt-1 h-1.5 w-1.5 rotate-45 border-b border-r border-signal" />
                    </div>
                  </div>

                  <div
                    className="grid"
                    style={{ gridTemplateColumns: `repeat(${WINDOW_SIZE}, minmax(0, 1fr))` }}
                  >
                    {cells.map(({ index, symbol, visited }) => {
                      const active = index === tapeView.head;
                      return (
                        <div key={index} className="min-w-0 px-px sm:px-[2px]">
                          <div
                            className={cn(
                              'flex h-12 flex-col items-center justify-between border px-0.5 py-1 sm:h-14 sm:px-1',
                              active
                                ? 'border-signal bg-signal text-panel'
                                : visited
                                  ? 'border-line bg-paper'
                                  : 'border-line/60 bg-panel',
                            )}
                          >
                            <span
                              className={cn(
                                'font-mono text-[8px]',
                                active ? 'text-panel' : 'text-ink-faint',
                              )}
                            >
                              {index}
                            </span>
                            <span
                              className={cn(
                                'font-mono text-sm font-semibold sm:text-base',
                                active
                                  ? 'text-panel'
                                  : symbol === '_'
                                    ? 'text-ink-faint'
                                    : 'text-ink',
                              )}
                            >
                              {symbol}
                            </span>
                            <span
                              className={cn(
                                'hidden font-mono text-[8px] sm:block',
                                active ? 'text-panel' : 'text-ink-faint',
                              )}
                            >
                              {visited ? 'seen' : 'blank'}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <p className="mt-1 border-t border-line pt-1.5 text-[12px] min-[1700px]:text-[14px] leading-4 text-ink-faint">
              This tape extends in both directions. A missing symbol is the blank symbol `_`.
            </p>
          </section>
        );
      })}
    </div>
  );
}
