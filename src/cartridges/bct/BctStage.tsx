import { ArrowLeft, ArrowRight, RotateCw } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { BctMachineState } from './interpreter';

interface BctStageProps {
  state: BctMachineState;
  output: string;
}

export function BctStage({ state }: BctStageProps) {
  const maxVisible = 28;
  const headCount = 14;
  const tailCount = 14;
  const omitted = Math.max(0, state.data.length - maxVisible);
  const visibleBits =
    omitted === 0
      ? state.data.map((bit, index) => ({ bit, index }))
      : [
          ...state.data.slice(0, headCount).map((bit, index) => ({ bit, index })),
          ...state.data
            .slice(-tailCount)
            .map((bit, index) => ({ bit, index: state.data.length - tailCount + index })),
        ];

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction ? `Last command: ${state.lastAction.label}` : 'Tag machine idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
      </div>

      <div className="grid grid-cols-3 gap-px border border-line bg-line sm:grid-cols-4">
        {[
          ['tick', `${state.tick}`],
          ['program ptr', `${state.programPointer}`],
          ['data length', `${state.data.length}`],
          ['last appended', state.lastAction?.appended ? '1 bit' : 'none'],
        ].map(([label, value]) => (
          <div key={label} className="bg-panel px-2.5 py-2">
            <div className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">{label}</div>
            <div className="mt-0.5 font-mono text-[12px] min-[1700px]:text-[14px] text-ink">{value}</div>
          </div>
        ))}
      </div>

      <section className="border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <RotateCw className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Program ring</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            {state.program.length} bits, pointer wraps
          </span>
        </div>

        <div className="mt-2 flex items-center gap-1.5 overflow-x-auto pb-1">
          {state.program.map((bit, index) => {
            const active = index === state.programPointer;
            return (
              <div
                key={`${index}-${bit}`}
                className={cn(
                  'flex h-8 w-8 shrink-0 items-center justify-center border font-mono text-[12px] min-[1700px]:text-[14px]',
                  active
                    ? 'border-signal bg-signal text-panel'
                    : 'border-line bg-paper text-ink-soft',
                )}
                title={`program bit ${index}`}
              >
                {bit}
              </div>
            );
          })}
          <RotateCw className="ml-1 h-3.5 w-3.5 shrink-0 text-ink-faint" />
        </div>
      </section>

      <section className="flex min-h-[180px] flex-1 flex-col border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Data queue</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            {state.data.length} bits
          </span>
        </div>

        <div className="mt-1 flex items-center justify-between text-[12px] min-[1700px]:text-[14px] text-ink-faint">
          <span className="flex items-center gap-1">
            <ArrowLeft className="h-3 w-3" />
            front exits here
          </span>
          <span className="flex items-center gap-1">
            new bits enter here
            <ArrowRight className="h-3 w-3" />
          </span>
        </div>

        <div className="mt-2 flex min-h-0 flex-1 items-center overflow-x-auto border border-line bg-paper p-2">
          {state.data.length === 0 ? (
            <div className="flex h-full w-full items-center justify-center text-[13px] min-[1700px]:text-[15px] text-ink-faint">
              The queue is empty, so the machine halted.
            </div>
          ) : (
            <div className="flex items-center gap-1">
              {visibleBits.map(({ bit, index }, position) => {
                const isFront = index === 0;
                const isNew =
                  Boolean(state.lastAction?.appended) && index === state.data.length - 1;
                const showOmitted = omitted > 0 && position === headCount;
                return (
                  <div key={`${index}-${bit}`} className="flex shrink-0 items-center gap-1">
                    {showOmitted && (
                      <span className="px-1 text-[12px] min-[1700px]:text-[14px] text-ink-faint">… {omitted} …</span>
                    )}
                    <div
                      className={cn(
                        'flex h-8 w-8 items-center justify-center border font-mono text-[12px] min-[1700px]:text-[14px]',
                        isFront
                          ? 'border-signal bg-signal text-panel'
                          : isNew
                            ? 'border-moss bg-moss/10 text-moss'
                            : 'border-line bg-panel text-ink-soft',
                      )}
                      title={`queue position ${index}`}
                    >
                      {bit}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <p className="mt-1.5 border-t border-line pt-1.5 text-[12px] min-[1700px]:text-[14px] leading-4 text-ink-faint">
          A 0 command drops the front bit. A 1 command keeps it and may append the next
          program bit when the front bit is 1.
        </p>
      </section>
    </div>
  );
}
