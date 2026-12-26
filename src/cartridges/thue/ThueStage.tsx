import { cn } from '../../utils/cn';
import type { ThueMachineState } from './interpreter';

interface ThueStageProps {
  state: ThueMachineState;
  output: string;
}

const MAX_TILES = 140;

function displayChar(char: string): string {
  if (char === ' ') return '␠';
  if (char === '\t') return '⇥';
  if (char === '\n') return '↵';
  return char;
}

export function ThueStage({ state }: ThueStageProps) {
  const chars = state.data.split('');
  const total = chars.length;
  const start =
    total <= MAX_TILES ? 0 : Math.max(0, Math.min(total - MAX_TILES, (state.matchStart ?? 0) - 35));
  const end = Math.min(total, start + MAX_TILES);
  const windowChars = chars.slice(start, end);

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction ? `Last step: ${state.lastAction.label}` : 'Thue machine idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
        <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">generation {state.generation}</span>
      </div>

      <div className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
        {[
          ['data length', `${state.data.length}`],
          ['rules', `${state.rules.length}`],
          ['active rule', state.activeRule === null ? 'none' : `${state.activeRule}`],
          ['match at', state.matchStart === null ? 'none' : `${state.matchStart}`],
        ].map(([label, value]) => (
          <div key={label} className="bg-panel px-2.5 py-2">
            <div className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">{label}</div>
            <div className="mt-0.5 font-mono text-[12px] min-[1700px]:text-[14px] text-ink">{value}</div>
          </div>
        ))}
      </div>

      <section className="border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Rule table</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">leftmost match wins</span>
        </div>
        <div className="mt-1.5 max-h-36 space-y-1 overflow-y-auto">
          {state.rules.length === 0 ? (
            <p className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">No rules loaded.</p>
          ) : (
            state.rules.map((rule) => (
              <div
                key={rule.index}
                className={cn(
                  'flex items-center gap-2 border px-2 py-1 text-[12px] min-[1700px]:text-[14px]',
                  state.activeRule === rule.index
                    ? 'border-signal bg-signal-soft text-signal'
                    : 'border-line bg-paper text-ink-soft',
                )}
              >
                <span className="w-5 text-[11px] min-[1700px]:text-[13px] text-ink-faint">{rule.index}</span>
                <code className="min-w-0 flex-1 truncate font-mono">{rule.lhs}</code>
                <span className="text-ink-faint">::=</span>
                <code className="min-w-0 flex-1 truncate font-mono">
                  {rule.rhs || 'ε'}
                </code>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="flex min-h-[200px] flex-1 flex-col border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Character ribbon</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            {state.data.length} chars
          </span>
        </div>

        <div className="mt-2 flex min-h-0 flex-1 flex-col">
          <div className="flex flex-1 flex-wrap content-start gap-1 overflow-y-auto border border-line bg-paper p-2">
            {start > 0 && (
              <span className="flex h-7 items-center px-1 text-[12px] min-[1700px]:text-[14px] text-ink-faint">…</span>
            )}
            {windowChars.map((char, offset) => {
              const index = start + offset;
              const matched =
                state.matchStart !== null &&
                state.matchLength !== null &&
                index >= state.matchStart &&
                index < state.matchStart + state.matchLength;
              return (
                <span
                  key={index}
                  className={cn(
                    'flex h-7 min-w-7 items-center justify-center border px-1 font-mono text-[11px] min-[1700px]:text-[13px]',
                    matched
                      ? 'border-signal bg-signal text-panel'
                      : 'border-line bg-panel text-ink-soft',
                  )}
                  title={`index ${index}`}
                >
                  {displayChar(char)}
                </span>
              );
            })}
            {end < total && (
              <span className="flex h-7 items-center px-1 text-[12px] min-[1700px]:text-[14px] text-ink-faint">…</span>
            )}
            {total === 0 && (
              <span className="m-auto text-[13px] min-[1700px]:text-[15px] text-ink-faint">The data string is empty.</span>
            )}
          </div>

          <div className="mt-1.5 border-t border-line pt-1.5 text-[12px] min-[1700px]:text-[14px] leading-4 text-ink-faint">
            {state.matchStart !== null && state.matchLength !== null
              ? `Matching ${JSON.stringify(state.data.slice(state.matchStart, state.matchStart + state.matchLength))} at index ${state.matchStart}.`
              : 'No active match. The next rewrite will search from the left.'}
          </div>
        </div>
      </section>
    </div>
  );
}
