import { BRAINFUCK_TAPE_SIZE, type BrainfuckMachineState } from './interpreter';
import { formatCellAscii, formatHex } from '../../utils/format';

const WINDOW_SIZE = 17;
const HALF_WINDOW = Math.floor(WINDOW_SIZE / 2);

interface BrainfuckStageProps {
  state: BrainfuckMachineState;
  output: string;
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 bg-panel px-2.5 py-2">
      <div className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">{label}</div>
      <div className="mt-0.5 truncate font-mono text-[12px] min-[1700px]:text-[14px] text-ink">{value}</div>
    </div>
  );
}

export function BrainfuckStage({ state }: BrainfuckStageProps) {
  const windowStart = Math.max(
    0,
    Math.min(state.pointer - HALF_WINDOW, BRAINFUCK_TAPE_SIZE - WINDOW_SIZE),
  );
  const pointerIndex = state.pointer - windowStart;
  const currentValue = state.cells[state.pointer] ?? 0;
  const span = state.maxVisited - state.minVisited;
  const pointerPercent =
    span === 0
      ? 50
      : Math.min(100, Math.max(0, ((state.pointer - state.minVisited) / span) * 100));

  const cells = Array.from({ length: WINDOW_SIZE }, (_, offset) => {
    const index = windowStart + offset;
    return { index, value: state.cells[index] ?? 0 };
  });

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction ? `Last action: ${state.lastAction.char}` : 'Tape idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
        <Metric label="Pointer" value={`cell ${state.pointer}`} />
        <Metric label="Value" value={`${currentValue}`} />
        <Metric label="Hex" value={formatHex(currentValue)} />
        <Metric label="Visited" value={`${state.minVisited} to ${state.maxVisited}`} />
      </div>

      <div className="min-h-0 flex-1 border border-line bg-panel">
        <div className="flex items-center justify-between gap-3 border-b border-line px-2.5 py-1.5 text-[12px] min-[1700px]:text-[14px] text-ink-soft">
          <span>Memory tape</span>
          <span className="text-ink-faint">
            window {windowStart} to {windowStart + WINDOW_SIZE - 1}
          </span>
        </div>

        <div className="p-2 sm:p-2.5">
          <div className="relative w-full pt-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 h-8 transition-transform duration-200 ease-out"
              style={{
                width: `${100 / WINDOW_SIZE}%`,
                transform: `translateX(${pointerIndex * 100}%)`,
              }}
            >
              <div className="flex h-full flex-col items-center justify-end pb-0.5">
                <span className="text-[11px] min-[1700px]:text-[13px] leading-none text-signal">ptr</span>
                <span className="mt-1 h-2.5 w-px bg-signal" />
                <span className="h-0 w-0 border-l-[5px] border-r-[5px] border-t-[6px] border-l-transparent border-r-transparent border-t-signal" />
              </div>
            </div>

            <div
              className="grid"
              style={{ gridTemplateColumns: `repeat(${WINDOW_SIZE}, minmax(0, 1fr))` }}
            >
              {cells.map(({ index, value }) => {
                const active = index === state.pointer;
                return (
                  <div key={index} className="min-w-0 px-px sm:px-[2px]">
                    <div
                      className={
                        active
                          ? 'flex h-[72px] flex-col items-center justify-between border border-signal bg-signal px-0.5 py-1 text-panel sm:h-[84px] sm:px-1 sm:py-1.5'
                          : 'flex h-[72px] flex-col items-center justify-between border border-line bg-paper px-0.5 py-1 sm:h-[84px] sm:px-1 sm:py-1.5'
                      }
                    >
                      <span
                        className={
                          active
                            ? 'font-mono text-[8px] text-panel sm:text-[9px]'
                            : 'font-mono text-[8px] text-ink-faint sm:text-[9px]'
                        }
                      >
                        {index}
                      </span>
                      <span
                        key={`${index}-${value}`}
                        className={
                          active
                            ? 'animate-cell-pop font-mono text-sm font-semibold tabular-nums text-panel sm:text-xl'
                            : value === 0
                              ? 'animate-cell-pop font-mono text-sm font-semibold tabular-nums text-ink-faint sm:text-xl'
                              : 'animate-cell-pop font-mono text-sm font-semibold tabular-nums text-ink sm:text-xl'
                        }
                      >
                        {value}
                      </span>
                      <div className="flex flex-col items-center gap-0.5">
                        <span
                          className={
                            active
                              ? 'hidden font-mono text-[9px] text-panel sm:block'
                              : 'hidden font-mono text-[9px] text-ink-faint sm:block'
                          }
                        >
                          {formatHex(value)}
                        </span>
                        <span
                          className={
                            active
                              ? 'flex h-3.5 min-w-3.5 items-center justify-center border border-panel/30 px-0.5 font-mono text-[8px] text-panel sm:h-4 sm:min-w-4 sm:px-1 sm:text-[9px]'
                              : 'flex h-3.5 min-w-3.5 items-center justify-center border border-line px-0.5 font-mono text-[8px] text-ink-soft sm:h-4 sm:min-w-4 sm:px-1 sm:text-[9px]'
                          }
                        >
                          {formatCellAscii(value)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="border border-line bg-panel p-2.5">
        <div className="flex items-center justify-between text-[12px] min-[1700px]:text-[14px] text-ink-soft">
          <span>Tape footprint</span>
          <span className="text-ink-faint">
            {state.minVisited} to {state.maxVisited}
          </span>
        </div>
        <div className="relative mt-3 h-3">
          <div className="absolute inset-x-0 top-1/2 h-px bg-line-strong" />
          <div className="absolute left-0 top-1/2 h-2 w-px -translate-y-1/2 bg-ink" />
          <div className="absolute right-0 top-1/2 h-2 w-px -translate-y-1/2 bg-ink" />
          <div
            className="absolute top-1/2 h-3 w-1 -translate-x-1/2 -translate-y-1/2 bg-signal"
            style={{ left: `${pointerPercent}%` }}
          />
        </div>
        <div className="mt-1 flex justify-between text-[12px] min-[1700px]:text-[14px] text-ink-faint">
          <span>min {state.minVisited}</span>
          {state.inputLength > 0 && (
            <span>
              input {state.inputIndex} / {state.inputLength}
            </span>
          )}
          <span>max {state.maxVisited}</span>
        </div>
      </div>
    </div>
  );
}
