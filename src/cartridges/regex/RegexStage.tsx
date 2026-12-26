import { Braces } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { RegexMachineState, RegexStatus } from './interpreter';

interface RegexStageProps {
  state: RegexMachineState;
  output: string;
}

function displayChar(char: string): string {
  if (char === ' ') return '␠';
  if (char === '\t') return '⇥';
  if (char === '\n') return '↵';
  return char;
}

function statusLabel(status: RegexStatus): string {
  if (status === 'advance') return 'advance';
  if (status === 'branch') return 'branch';
  if (status === 'fail') return 'backtrack';
  if (status === 'match') return 'match';
  if (status === 'nomatch') return 'no match';
  return 'idle';
}

function statusClass(status: RegexStatus): string {
  if (status === 'advance' || status === 'match') return 'text-moss';
  if (status === 'branch') return 'text-blueprint';
  if (status === 'fail') return 'text-ochre';
  if (status === 'nomatch') return 'text-signal';
  return 'text-ink-faint';
}

export function RegexStage({ state }: RegexStageProps) {
  const patternChars = state.pattern.split('');
  const textChars = state.text.split('');
  const active = state.activeSpan;

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction ? `Last state: ${state.lastAction.label}` : 'Matcher idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
      </div>

      <section className="border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <Braces className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Pattern rail</span>
          <span className={cn('ml-auto font-mono text-[10px]', statusClass(state.status))}>
            {statusLabel(state.status)}
          </span>
        </div>

        <div className="mt-2 flex overflow-x-auto border border-line bg-paper">
          {patternChars.length === 0 ? (
            <div className="px-2 py-1.5 text-[13px] min-[1700px]:text-[15px] text-ink-faint">empty pattern</div>
          ) : (
            patternChars.map((char, index) => {
              const isActive = Boolean(active && index >= active.from && index < active.to);
              return (
                <div
                  key={`${index}-${char}`}
                  className={cn(
                    'flex h-8 min-w-6 shrink-0 items-center justify-center border-r border-line px-1 font-mono text-[11px] min-[1700px]:text-[13px] last:border-r-0',
                    isActive ? 'bg-signal text-panel' : 'text-ink-soft',
                  )}
                  title={`position ${index}`}
                >
                  {displayChar(char)}
                </div>
              );
            })
          )}
        </div>
      </section>

      <div className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-5">
        {[
          ['start', `${state.start}`],
          ['cursor', `${state.pos}`],
          ['threads', `${state.threadDepth}`],
          ['backtracks', `${state.backtrackCount}`],
          [
            'result',
            state.result === null ? 'pending' : state.result ? 'match' : 'no match',
          ],
        ].map(([label, value]) => (
          <div key={label} className="bg-panel px-2.5 py-2">
            <div className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">{label}</div>
            <div className="mt-0.5 font-mono text-[12px] min-[1700px]:text-[14px] text-ink">{value}</div>
          </div>
        ))}
      </div>

      <section className="flex min-h-[180px] flex-1 flex-col border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Character strip</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            {textChars.length} chars, cursor {state.pos}
          </span>
        </div>

        <div className="mt-2 flex min-h-0 flex-1 items-center overflow-x-auto border border-line bg-paper p-2">
          {textChars.length === 0 ? (
            <div className="flex h-full w-full items-center justify-center text-[13px] min-[1700px]:text-[15px] text-ink-faint">
              The test string is empty.
            </div>
          ) : (
            <div className="flex items-center gap-1">
              {textChars.map((char, index) => {
                const inMatch =
                  state.matchRange !== null &&
                  index >= state.matchRange.start &&
                  index < state.matchRange.end;
                const isCursor = index === state.pos;
                const failedCursor = isCursor && state.status === 'fail';
                return (
                  <div
                    key={`${index}-${char}`}
                    className={cn(
                      'flex h-10 w-8 shrink-0 flex-col items-center justify-center border font-mono text-[11px] min-[1700px]:text-[13px]',
                      inMatch
                        ? 'border-moss bg-moss/10 text-moss'
                        : failedCursor
                          ? 'border-ochre bg-ochre/10 text-ochre'
                          : isCursor
                            ? 'border-signal bg-signal-soft text-signal'
                            : 'border-line text-ink-soft',
                    )}
                    title={`index ${index}, code ${char.charCodeAt(0)}`}
                  >
                    <span>{displayChar(char)}</span>
                    <span className="text-[7px] text-ink-faint">{index}</span>
                  </div>
                );
              })}
              {state.pos === textChars.length && (
                <div className="flex h-10 w-8 shrink-0 items-center justify-center border border-dashed border-signal text-[8px] text-signal">
                  end
                </div>
              )}
            </div>
          )}
        </div>

        <p className="mt-1.5 border-t border-line pt-1.5 text-[12px] min-[1700px]:text-[14px] leading-4 text-ink-faint">
          The cursor shows where the current thread is reading. A failed branch flashes the
          cursor amber before the engine backtracks.
        </p>
      </section>
    </div>
  );
}
