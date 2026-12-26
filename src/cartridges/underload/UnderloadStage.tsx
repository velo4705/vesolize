import { Code2, Layers } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { UnderloadMachineState } from './interpreter';

interface UnderloadStageProps {
  state: UnderloadMachineState;
  output: string;
}

const MAX_STACK_TEXT = 44;

export function UnderloadStage({ state }: UnderloadStageProps) {
  const reversed = [...state.stack].reverse();
  const windowStart = state.streamWindow[0]?.index ?? 0;
  const windowEnd = state.streamWindow[state.streamWindow.length - 1]?.index ?? 0;

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction ? `Last op: ${state.lastAction.label}` : 'Underload idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
      </div>

      <div className="grid grid-cols-3 gap-px border border-line bg-line">
        {[
          ['stack depth', `${state.stack.length}`],
          ['stream length', `${state.streamLength}`],
          ['ip', `${state.ip}`],
        ].map(([label, value]) => (
          <div key={label} className="bg-panel px-2.5 py-2">
            <div className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">{label}</div>
            <div className="mt-0.5 font-mono text-[12px] min-[1700px]:text-[14px] text-ink">{value}</div>
          </div>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-2">
        <section className="flex min-h-[220px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2 border-b border-line pb-1">
            <Layers className="h-3.5 w-3.5 text-ink-faint" />
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">String-capsule stack</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">top first</span>
          </div>

          <div className="mt-1.5 flex min-h-0 flex-1 flex-col justify-end gap-1.5 overflow-y-auto pr-1">
            {reversed.length === 0 ? (
              <div className="m-auto border border-dashed border-line px-5 py-6 text-center text-[13px] min-[1700px]:text-[15px] text-ink-faint">
                The string stack is empty.
              </div>
            ) : (
              reversed.map((value, index) => (
                <div
                  key={`${index}-${value}`}
                  className={cn(
                    'animate-stack-drop border px-2 py-1.5',
                    index === 0
                      ? 'border-signal bg-signal text-panel'
                      : 'border-line bg-paper text-ink-soft',
                  )}
                  title={value}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        'shrink-0 text-[11px] min-[1700px]:text-[13px]',
                        index === 0 ? 'text-panel' : 'text-ink-faint',
                      )}
                    >
                      {index === 0 ? 'top' : index}
                    </span>
                    <span className="min-w-0 flex-1 truncate font-mono text-[11px] min-[1700px]:text-[13px]">
                      "{value.length > MAX_STACK_TEXT ? `${value.slice(0, MAX_STACK_TEXT)}…` : value}"
                    </span>
                    <span
                      className={cn(
                        'shrink-0 text-[11px] min-[1700px]:text-[13px]',
                        index === 0 ? 'text-panel' : 'text-ink-faint',
                      )}
                    >
                      {value.length}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="flex min-h-[220px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2 border-b border-line pb-1">
            <Code2 className="h-3.5 w-3.5 text-ink-faint" />
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Active instruction stream</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
              {state.ip} / {state.streamLength}
            </span>
          </div>

          <div className="mt-1.5 min-h-0 flex-1 overflow-y-auto">
            {windowStart > 0 && (
              <div className="text-center text-[11px] min-[1700px]:text-[13px] text-ink-faint">…</div>
            )}
            {state.streamWindow.map((token) => (
              <div
                key={token.index}
                className={cn(
                  'flex items-center gap-2 border-b border-line px-1.5 py-1 font-mono text-[10px] last:border-b-0',
                  token.active
                    ? 'bg-signal text-panel'
                    : 'text-ink-soft',
                )}
              >
                <span
                  className={cn(
                    'w-6 shrink-0 text-[8px]',
                    token.active ? 'text-panel' : 'text-ink-faint',
                  )}
                >
                  {token.index}
                </span>
                <span className="min-w-0 flex-1 truncate">{token.label}</span>
              </div>
            ))}
            {windowEnd < state.streamLength - 1 && (
              <div className="text-center text-[11px] min-[1700px]:text-[13px] text-ink-faint">…</div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
