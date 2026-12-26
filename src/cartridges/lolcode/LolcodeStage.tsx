import { Braces, GitBranch, Terminal } from 'lucide-react';
import { cn } from '../../utils/cn';
import { inspectLolValue, type LolMachineState } from './interpreter';

interface LolcodeStageProps {
  state: LolMachineState;
  output: string;
}

export function LolcodeStage({ state, output }: LolcodeStageProps) {
  const decision = state.decision;

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction ? `Last action: ${state.lastAction.label}` : 'LOLCODE machine idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
        <span className="text-[12px] min-[1700px]:text-[14px] tabular-nums text-ink-faint">pc {state.pc}</span>
      </div>

      <section className="border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <Braces className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Variable shelf</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            {state.variables.length} live
          </span>
        </div>

        <div className="mt-2 flex flex-wrap gap-1.5">
          {state.variables.map((variable) => {
            const mutated = state.lastMutation?.name === variable.name;
            return (
              <div
                key={variable.name}
                className={cn(
                  'min-w-[110px] flex-1 border bg-paper px-2.5 py-2',
                  variable.name === 'IT' ? 'border-signal' : 'border-line',
                )}
              >
                <div className="text-[11px] min-[1700px]:text-[13px] text-ink-faint">{variable.name}</div>
                <div
                  key={`${variable.name}-${mutated ? state.lastMutation?.id : 'stable'}`}
                  className={cn(
                    'mt-0.5 truncate font-mono text-[12px] min-[1700px]:text-[14px]',
                    variable.name === 'IT' ? 'text-signal' : 'text-ink',
                    mutated && 'animate-cell-pop',
                  )}
                  title={inspectLolValue(variable.value)}
                >
                  {inspectLolValue(variable.value)}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <GitBranch className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Decision gate</span>
          <span className="ml-auto font-mono text-[10px] text-ink-faint">
            {decision ? decision.source : 'waiting'}
          </span>
        </div>

        <div className="mt-2 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <div
            className={cn(
              'border px-2 py-1.5 text-center text-[12px] min-[1700px]:text-[14px]',
              decision?.value === true
                ? 'border-moss bg-moss/10 text-moss'
                : 'border-line bg-paper text-ink-faint',
            )}
          >
            true path
          </div>

          <div
            className={cn(
              'min-w-24 border px-3 py-2 text-center',
              decision === null
                ? 'border-line bg-paper text-ink-faint'
                : decision.value
                  ? 'border-moss bg-moss/10 text-moss'
                  : 'border-signal bg-signal-soft text-signal',
            )}
          >
            <div className="text-[11px] min-[1700px]:text-[13px]">condition</div>
            <div className="font-mono text-sm font-semibold">
              {decision ? (decision.value ? 'WIN' : 'LOSE') : 'pending'}
            </div>
          </div>

          <div
            className={cn(
              'border px-2 py-1.5 text-center text-[12px] min-[1700px]:text-[14px]',
              decision?.value === false
                ? 'border-signal bg-signal-soft text-signal'
                : 'border-line bg-paper text-ink-faint',
            )}
          >
            false path
          </div>
        </div>
      </section>

      <section className="flex min-h-[140px] flex-1 flex-col border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <Terminal className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Terminal</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            {output.length} chars
          </span>
        </div>

        <div className="relative mt-3 flex min-h-0 flex-1 flex-col border border-line bg-paper p-2.5">
          <span className="absolute -top-1 left-5 h-2 w-2 rotate-45 border-l border-t border-line bg-paper" />
          {output ? (
            <pre className="min-h-0 flex-1 overflow-y-auto whitespace-pre-wrap break-words font-mono text-[11px] min-[1700px]:text-[13px] leading-5 text-ink">
              {output}
            </pre>
          ) : (
            <div className="flex flex-1 items-center justify-center text-[13px] min-[1700px]:text-[15px] text-ink-faint">
              VISIBLE output shows up here.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
