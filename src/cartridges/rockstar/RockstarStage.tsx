import { Music, Terminal } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { RockMachineState } from './interpreter';

interface RockstarStageProps {
  state: RockMachineState;
  output: string;
}

export function RockstarStage({ state, output }: RockstarStageProps) {
  const poetic = state.poetic;

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction ? `Last lyric: ${state.lastAction.detail}` : 'Rockstar idle'}
        </span>
        {state.condition && (
          <span
            className={cn(
              'ml-auto border px-1.5 py-0.5 text-[11px] min-[1700px]:text-[13px]',
              state.condition.value
                ? 'border-moss text-moss'
                : 'border-signal text-signal',
            )}
          >
            {state.condition.text} = {state.condition.value ? 'true' : 'false'}
          </span>
        )}
      </div>

      <section className="border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <Music className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Poetic number breakdown</span>
          {poetic && (
            <span className="ml-auto font-mono text-[10px] text-signal">= {poetic.value}</span>
          )}
        </div>

        {poetic ? (
          <>
            <div className="mt-2 flex flex-wrap gap-1">
              {poetic.words.map((word, index) => (
                <div
                  key={`${word}-${index}`}
                  className="flex min-w-12 flex-col items-center border border-line bg-paper px-1.5 py-1"
                >
                  <span className="max-w-24 truncate text-[12px] min-[1700px]:text-[14px] text-ink-soft">{word}</span>
                  <span className="font-mono text-[9px] text-blueprint">
                    {poetic.lengths[index]}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-1.5 border-t border-line pt-1 text-[12px] min-[1700px]:text-[14px] text-ink-faint">
              letter counts to {poetic.digits} to {poetic.value}
            </div>
          </>
        ) : (
          <p className="mt-1.5 text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            No poetic literal has been evaluated yet. Try a phrase like “a lovestruck ladykiller”.
          </p>
        )}
      </section>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-[minmax(0,1fr)_240px]">
        <section className="flex min-h-[200px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Stage variable shelf</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
              {state.variables.length} live
            </span>
          </div>

          <div className="mt-2 grid min-h-0 flex-1 auto-rows-min grid-cols-2 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-3">
            {state.variables.length === 0 ? (
              <div className="col-span-full flex items-center justify-center border border-dashed border-line px-4 py-8 text-[13px] min-[1700px]:text-[15px] text-ink-faint">
                No variables on stage yet.
              </div>
            ) : (
              state.variables.map((variable) => (
                <div
                  key={variable.name}
                  className="flex min-h-16 flex-col justify-center border border-line bg-paper px-2 py-1.5"
                >
                  <span className="truncate text-[11px] min-[1700px]:text-[13px] text-ink-faint">{variable.name}</span>
                  <span className="truncate font-mono text-[15px] font-semibold text-ink">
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
            <span className="text-[12px] min-[1700px]:text-[14px] text-console-text/65">Amp output</span>
          </div>
          <div className="mt-1.5 min-h-0 flex-1 overflow-y-auto">
            {output ? (
              <pre className="whitespace-pre-wrap break-words font-mono text-[11px] min-[1700px]:text-[13px] leading-5 text-console-text">
                {output}
              </pre>
            ) : (
              <span className="font-sans text-[13px] min-[1700px]:text-[15px] text-console-text/55">
                Shout writes the chorus here.
              </span>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
