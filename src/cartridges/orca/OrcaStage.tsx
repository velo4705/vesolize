import { useState } from 'react';
import { cn } from '../../utils/cn';
import type { OrcaMachineState } from './interpreter';

interface OrcaStageProps {
  state: OrcaMachineState;
  output: string;
}

interface SelectedCell {
  x: number;
  y: number;
}

const OPERATOR_NOTES: Record<string, string> = {
  D: 'clock divider, emits * every other frame',
  G: 'generator, emits * every third frame',
  C: 'frame counter, writes the last digit east',
  '+': 'adds west and north, writes the result south',
  ';': 'prints the character to its west',
  E: 'moves east',
  W: 'moves west',
  N: 'moves north',
  S: 'moves south',
  '*': 'bang pulse',
};

function cellValue(char: string | undefined): string {
  return char && char !== ' ' ? char : '·';
}

export function OrcaStage({ state, output }: OrcaStageProps) {
  const [selected, setSelected] = useState<SelectedCell | null>(null);
  const activeKeys = new Set(state.active.map((cell) => `${cell.x},${cell.y}`));
  const bangKeys = new Set(state.bangs.map((cell) => `${cell.x},${cell.y}`));
  const cellAt = (x: number, y: number): string => {
    if (x < 0 || y < 0 || x >= state.width || y >= state.height) return ' ';
    return state.grid[y]?.[x] ?? ' ';
  };
  const selectedChar = selected ? cellAt(selected.x, selected.y) : ' ';

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction?.label ?? 'ORCA idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
        {[
          ['frame', `${state.frame}`],
          ['active', `${state.active.length}`],
          ['bangs', `${state.bangs.length}`],
          ['output', `${output.length} chars`],
        ].map(([label, value]) => (
          <div key={label} className="bg-panel px-2.5 py-2">
            <div className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">{label}</div>
            <div className="mt-0.5 font-mono text-[12px] min-[1700px]:text-[14px] text-ink">{value}</div>
          </div>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-[minmax(0,1fr)_200px]">
        <section className="flex min-h-[240px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Livecoding matrix</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
              {state.width} by {state.height}
            </span>
          </div>

          <div className="mt-2 flex min-h-0 flex-1">
            <div
              className="grid h-full w-full gap-0.5"
              style={{
                gridTemplateColumns: `repeat(${Math.max(1, state.width)}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${Math.max(1, state.height)}, minmax(0, 1fr))`,
              }}
            >
              {Array.from({ length: state.height }, (_, y) =>
                Array.from({ length: state.width }, (_, x) => {
                  const char = cellAt(x, y);
                  const active = activeKeys.has(`${x},${y}`);
                  const bang = bangKeys.has(`${x},${y}`);
                  const selectedCell = selected?.x === x && selected?.y === y;
                  return (
                    <button
                      key={`${x}-${y}`}
                      type="button"
                      tabIndex={-1}
                      onClick={() => setSelected({ x, y })}
                      title={`${x}, ${y}: ${char === ' ' ? 'empty' : char}`}
                      className={cn(
                        'relative flex h-full w-full min-h-0 min-w-0 items-center justify-center border font-mono text-[clamp(8px,1.4vw,11px)]',
                        active
                          ? 'border-signal bg-signal text-panel'
                          : bang
                            ? 'border-ochre bg-ochre/15 text-ochre'
                            : char !== ' '
                              ? 'border-line bg-paper text-ink'
                              : 'border-line/60 bg-panel text-ink-faint/50',
                        selectedCell && 'ring-1 ring-signal ring-offset-1 ring-offset-panel',
                      )}
                    >
                      {char === ' ' ? '·' : char}
                    </button>
                  );
                }),
              )}
            </div>
          </div>

          <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 border-t border-line pt-1.5 text-[11px] min-[1700px]:text-[13px] text-ink-faint">
            <span className="text-signal">active operator</span>
            <span className="text-ochre">bang pulse</span>
            <span>click a cell to inspect its ports</span>
          </div>
        </section>

        <section className="flex min-h-[180px] flex-col border border-line bg-panel p-2.5">
          <div className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Port inspector</div>

          {selected ? (
            <>
              <div className="mt-1.5 flex items-center justify-between border border-line bg-paper px-2 py-1.5 text-[12px] min-[1700px]:text-[14px] text-ink-soft">
                <span>
                  cell {selected.x}, {selected.y}
                </span>
                <span className="font-mono text-[12px] min-[1700px]:text-[14px] text-ink">
                  {selectedChar === ' ' ? '·' : selectedChar}
                </span>
              </div>
              <p className="mt-1 text-[12px] min-[1700px]:text-[14px] leading-4 text-ink-faint">
                {OPERATOR_NOTES[selectedChar] ?? 'A data cell or empty space.'}
              </p>

              <div className="mt-2 grid grid-cols-3 gap-px border border-line bg-line">
                {[
                  null,
                  { dir: 'N', x: selected.x, y: selected.y - 1 },
                  null,
                  { dir: 'W', x: selected.x - 1, y: selected.y },
                  { dir: 'C', x: selected.x, y: selected.y },
                  { dir: 'E', x: selected.x + 1, y: selected.y },
                  null,
                  { dir: 'S', x: selected.x, y: selected.y + 1 },
                  null,
                ].map((port, index) =>
                  port === null ? (
                    <div key={index} className="bg-panel" />
                  ) : (
                    <div
                      key={index}
                      className={cn(
                        'flex aspect-square flex-col items-center justify-center bg-paper text-[12px] min-[1700px]:text-[14px]',
                        port.dir === 'C' ? 'text-signal' : 'text-ink-soft',
                      )}
                    >
                      <span className="text-[8px] text-ink-faint">{port.dir}</span>
                      <span className="font-mono">{cellValue(cellAt(port.x, port.y))}</span>
                    </div>
                  ),
                )}
              </div>
            </>
          ) : (
            <div className="mt-2 flex flex-1 items-center justify-center border border-dashed border-line px-3 text-center text-[12px] min-[1700px]:text-[14px] text-ink-faint">
              Click a grid cell to see its north, east, south, and west ports.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
