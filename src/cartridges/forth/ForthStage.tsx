import type { ReactNode } from 'react';
import { ArrowDown, BookOpen, Box, CornerDownRight, Layers } from 'lucide-react';
import { cn } from '../../utils/cn';
import { FORTH_BUILTIN_WORDS, type ForthMachineState } from './interpreter';

interface ForthStageProps {
  state: ForthMachineState;
  output: string;
}

function PanelHeader({
  icon,
  title,
  meta,
}: {
  icon: ReactNode;
  title: string;
  meta?: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-ink-faint">{icon}</span>
      <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">{title}</span>
      {meta && <span className="ml-auto font-mono text-[10px] text-ink-faint">{meta}</span>}
    </div>
  );
}

export function ForthStage({ state }: ForthStageProps) {
  const topLoop = state.loops[state.loops.length - 1];
  const reversedStack = [...state.dataStack].reverse();

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction ? `Last action: ${state.lastAction.label}` : 'Stack machine idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
        {state.currentWord && (
          <span className="border-l border-line pl-2 text-[12px] min-[1700px]:text-[14px] text-blueprint">
            running {state.currentWord}
          </span>
        )}
        {state.callDepth > 0 && (
          <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            depth {state.callDepth}
          </span>
        )}
      </div>

      <div className="grid min-h-0 flex-1 gap-2.5 xl:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)]">
        <section className="flex min-h-[290px] flex-col border border-line bg-panel p-2.5">
          <PanelHeader
            icon={<Layers className="h-3.5 w-3.5" />}
            title="Data stack"
            meta={`depth ${state.dataStack.length}`}
          />
          <div className="mt-1 flex items-center gap-1.5 text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            <ArrowDown className="h-3 w-3" />
            new items drop in at the top
          </div>

          <div className="relative flex min-h-0 flex-1 flex-col justify-end gap-1.5 overflow-y-auto py-2.5 pr-1">
            {reversedStack.length === 0 ? (
              <div className="m-auto flex flex-col items-center gap-1.5 border border-dashed border-line px-6 py-7 text-center">
                <Box className="h-4 w-4 text-ink-faint" />
                <p className="text-[13px] min-[1700px]:text-[15px] text-ink-soft">The data stack is empty.</p>
                <p className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">push a number to begin</p>
              </div>
            ) : (
              reversedStack.map((value, reversedIndex) => {
                const stackIndex = state.dataStack.length - 1 - reversedIndex;
                const isTop = reversedIndex === 0;
                const isTouched = Boolean(
                  state.lastAction &&
                    state.lastAction.produced > 0 &&
                    reversedIndex < state.lastAction.produced,
                );
                return (
                  <div
                    key={`${stackIndex}-${value}`}
                    className={cn(
                      'animate-stack-drop flex items-center gap-2.5 border px-2.5 py-2',
                      isTop
                        ? 'border-signal bg-signal text-panel'
                        : isTouched
                          ? 'border-blueprint bg-blueprint/5 text-blueprint'
                          : 'border-line-strong bg-paper text-ink',
                    )}
                  >
                    <span
                      className={cn(
                        'w-4 shrink-0 font-mono text-[9px]',
                        isTop ? 'text-panel' : 'text-ink-faint',
                      )}
                    >
                      {stackIndex}
                    </span>
                    <span className="font-mono text-base font-semibold tabular-nums">{value}</span>
                    {isTop && (
                      <span className="ml-auto text-[11px] min-[1700px]:text-[13px] text-panel">top</span>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <div className="mt-1 h-1 bg-ink" />
        </section>

        <div className="flex min-h-0 flex-col gap-2.5">
          <section className="border border-line bg-panel p-2.5">
            <PanelHeader
              icon={<CornerDownRight className="h-3.5 w-3.5" />}
              title="Return stack"
              meta={topLoop ? `i ${topLoop.index} / ${topLoop.limit}` : 'empty'}
            />

            {state.loops.length === 0 ? (
              <p className="mt-1.5 text-[13px] min-[1700px]:text-[15px] text-ink-faint">No loop frames.</p>
            ) : (
              <div className="mt-1.5 border-y border-line">
                {state.loops.map((loop, index) => (
                  <div
                    key={`${index}-${loop.limit}-${loop.index}`}
                    className="flex items-center gap-2 border-b border-line py-1.5 text-[12px] min-[1700px]:text-[14px] tabular-nums last:border-b-0"
                  >
                    <span className="text-ink-faint">loop {index + 1}</span>
                    <span className="text-ink-soft">limit</span>
                    <span className="text-ink">{loop.limit}</span>
                    <span className="ml-auto text-ink-soft">i</span>
                    <span className="text-signal">{loop.index}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-1.5 font-mono text-[10px] text-ink-faint">
              [ {state.returnStack.join(' ')} ]
            </div>
            <p className="mt-0.5 text-[12px] min-[1700px]:text-[14px] leading-4 text-ink-faint">
              DO pushes a limit and index. LOOP increments and pops them.
            </p>
          </section>

          <section className="flex min-h-[130px] flex-1 flex-col border border-line bg-panel p-2.5">
            <PanelHeader
              icon={<BookOpen className="h-3.5 w-3.5" />}
              title="Dictionary"
              meta={`${state.userWords.length} custom`}
            />

            <div className="mt-1.5 min-h-0 flex-1 overflow-y-auto">
              {state.userWords.length === 0 ? (
                <div className="border border-dashed border-line px-2.5 py-2.5">
                  <p className="text-[13px] min-[1700px]:text-[15px] text-ink-soft">No custom words yet.</p>
                  <p className="mt-0.5 font-mono text-[10px] text-ink-faint">: NAME ... ;</p>
                </div>
              ) : (
                state.userWords.map((word) => (
                  <div
                    key={word.name}
                    className="border-b border-line py-1.5 font-mono text-[11px] min-[1700px]:text-[13px] last:border-b-0"
                  >
                    <span className="text-signal">: {word.name}</span>{' '}
                    <span className="text-ink-soft">{word.body}</span>{' '}
                    <span className="text-ink-faint">;</span>
                  </div>
                ))
              )}
            </div>

            <p className="mt-1.5 max-h-16 overflow-y-auto border-t border-line pt-1.5 text-[11px] min-[1700px]:text-[13px] leading-4 text-ink-faint">
              built-ins:{' '}
              <span className="font-mono">{FORTH_BUILTIN_WORDS.join(' ')}</span>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
