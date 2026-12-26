import { MessageSquare, Users } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { ShakespeareMachineState } from './interpreter';

interface ShakespeareStageProps {
  state: ShakespeareMachineState;
  output: string;
}

export function ShakespeareStage({ state }: ShakespeareStageProps) {
  const onStage = state.characters.filter((character) => character.onStage);
  const offStage = state.characters.filter((character) => !character.onStage);

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction ? `Last line: ${state.lastAction.label}` : 'The curtain is up'}
        </span>
        {state.scene && (
          <span className="border-l border-line pl-2 text-[12px] min-[1700px]:text-[14px] text-ink-soft">
            {state.scene}
          </span>
        )}
        {state.comparison !== null && (
          <span
            className={cn(
              'ml-auto border px-1.5 py-0.5 text-[11px] min-[1700px]:text-[13px]',
              state.comparison ? 'border-moss text-moss' : 'border-signal text-signal',
            )}
          >
            comparison {state.comparison ? 'WIN' : 'LOSE'}
          </span>
        )}
      </div>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-[minmax(0,1fr)_180px]">
        <section className="flex min-h-[230px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <Users className="h-3.5 w-3.5 text-ink-faint" />
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">On stage</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
              {onStage.length} present
            </span>
          </div>

          <div className="mt-2 flex min-h-0 flex-1 flex-wrap content-center items-center justify-center gap-2 overflow-y-auto">
            {onStage.length === 0 ? (
              <div className="border border-dashed border-line px-5 py-6 text-center text-[13px] min-[1700px]:text-[15px] text-ink-faint">
                Nobody is on stage yet. Use [Enter Name].
              </div>
            ) : (
              onStage.map((character) => (
                <div
                  key={character.name}
                  className={cn(
                    'min-w-[112px] border px-3 py-2',
                    character.active
                      ? 'border-signal bg-signal-soft text-signal'
                      : 'border-line bg-paper text-ink',
                  )}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] min-[1700px]:text-[15px] font-medium">{character.name}</span>
                    {character.active && (
                      <span className="ml-auto border border-signal px-1 text-[8px]">
                        acting
                      </span>
                    )}
                  </div>
                  <div className="mt-1 font-mono text-xl font-semibold tabular-nums">
                    {character.value}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="flex min-h-[180px] flex-col border border-line bg-panel p-2.5">
          <div className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Wings</div>
          <div className="mt-1.5 min-h-0 flex-1 space-y-1 overflow-y-auto">
            {offStage.length === 0 ? (
              <div className="flex h-full items-center justify-center border border-dashed border-line px-3 text-center text-[12px] min-[1700px]:text-[14px] text-ink-faint">
                Everyone is on stage.
              </div>
            ) : (
              offStage.map((character) => (
                <div
                  key={character.name}
                  className="flex items-center justify-between border border-line bg-panel px-2 py-1.5 text-[12px] min-[1700px]:text-[14px] text-ink-faint"
                >
                  <span>{character.name}</span>
                  <span className="font-mono">{character.value}</span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <section className="min-h-[110px] border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Speech bubble</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            active {state.active ?? 'nobody'}
          </span>
        </div>

        <div className="relative mt-3 border border-line bg-paper p-3 text-[12px] min-[1700px]:text-[14px] leading-5 text-ink">
          <span className="absolute -top-1 left-5 h-2 w-2 rotate-45 border-l border-t border-line bg-paper" />
          {state.lastAction?.detail ?? 'The stage is quiet.'}
        </div>
      </section>
    </div>
  );
}
