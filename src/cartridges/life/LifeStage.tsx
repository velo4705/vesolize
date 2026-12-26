import { useState } from 'react';
import { cn } from '../../utils/cn';
import type { LifeMachineState } from './interpreter';

interface LifeStageProps {
  state: LifeMachineState;
  output: string;
}

interface HoverCell {
  x: number;
  y: number;
}

export function LifeStage({ state }: LifeStageProps) {
  const [hover, setHover] = useState<HoverCell | null>(null);
  const alive = new Set(state.live.map((cell) => `${cell.x},${cell.y}`));
  const born = new Set(state.born.map((cell) => `${cell.x},${cell.y}`));
  const died = new Set(state.died.map((cell) => `${cell.x},${cell.y}`));

  const pad = 3;
  const width = Math.min(
    64,
    Math.max(16, state.bounds.maxX - state.bounds.minX + 1 + pad * 2),
  );
  const height = Math.min(
    40,
    Math.max(12, state.bounds.maxY - state.bounds.minY + 1 + pad * 2),
  );
  const centerX = (state.bounds.minX + state.bounds.maxX) / 2;
  const centerY = (state.bounds.minY + state.bounds.maxY) / 2;
  const startX = Math.round(centerX - width / 2);
  const startY = Math.round(centerY - height / 2);

  const hoverAlive = hover ? alive.has(`${hover.x},${hover.y}`) : false;
  const hoverNeighbors = hover
    ? state.live.filter(
        (cell) =>
          Math.abs(cell.x - hover.x) <= 1 &&
          Math.abs(cell.y - hover.y) <= 1 &&
          !(cell.x === hover.x && cell.y === hover.y),
      ).length
    : 0;

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction?.label ?? 'Life idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
        {[
          ['generation', `${state.generation}`],
          ['population', `${state.population}`],
          ['born', `${state.born.length}`],
          ['died', `${state.died.length}`],
        ].map(([label, value]) => (
          <div key={label} className="bg-panel px-2.5 py-2">
            <div className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">{label}</div>
            <div className="mt-0.5 font-mono text-[12px] min-[1700px]:text-[14px] text-ink">{value}</div>
          </div>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-[minmax(0,1fr)_180px]">
        <section className="flex min-h-[220px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Cellular grid</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
              {width} by {height} view
            </span>
          </div>

          <div className="mt-2 flex min-h-0 flex-1 flex-col">
            <div
              className="grid flex-1 gap-px overflow-hidden border border-line bg-line"
              style={{
                gridTemplateColumns: `repeat(${width}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${height}, minmax(0, 1fr))`,
              }}
            >
              {Array.from({ length: height }, (_, row) =>
                Array.from({ length: width }, (_, column) => {
                  const x = startX + column;
                  const y = startY + row;
                  const key = `${x},${y}`;
                  const isAlive = alive.has(key);
                  const isBorn = born.has(key);
                  const isDied = died.has(key);
                  const isHover = hover?.x === x && hover?.y === y;
                  return (
                    <div
                      key={key}
                      title={`Cell ${x}, ${y}, ${isAlive ? 'alive' : 'dead'}`}
                      onMouseEnter={() => setHover({ x, y })}
                      className={cn(
                        'min-h-0 min-w-0',
                        isHover && 'z-10 ring-1 ring-signal',
                        isBorn
                          ? 'bg-moss'
                          : isAlive
                            ? 'bg-ink'
                            : isDied
                              ? 'bg-signal/25'
                              : 'bg-paper',
                      )}
                    />
                  );
                }),
              )}
            </div>
          </div>

          <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 border-t border-line pt-1.5 text-[11px] min-[1700px]:text-[13px] text-ink-faint">
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 border border-line bg-ink" /> alive
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 border border-line bg-moss" /> born
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 border border-line bg-signal/25" /> died
            </span>
            <span className="ml-auto">hover a cell to inspect it</span>
          </div>
        </section>

        <section className="flex min-h-[180px] flex-col border border-line bg-panel p-2.5">
          <div className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Cell inspector</div>

          {hover ? (
            <>
              <div className="mt-1.5 border border-line bg-paper px-2 py-1.5 text-[12px] min-[1700px]:text-[14px] text-ink-soft">
                cell {hover.x}, {hover.y}
              </div>
              <div className="mt-1 flex items-center justify-between text-[12px] min-[1700px]:text-[14px] text-ink-soft">
                <span>{hoverAlive ? 'alive' : 'dead'}</span>
                <span>{hoverNeighbors} neighbours</span>
              </div>

              <div className="mx-auto mt-2 grid w-24 grid-cols-3 gap-px border border-line bg-line">
                {Array.from({ length: 9 }, (_, index) => {
                  const dx = (index % 3) - 1;
                  const dy = Math.floor(index / 3) - 1;
                  const x = hover.x + dx;
                  const y = hover.y + dy;
                  const center = dx === 0 && dy === 0;
                  const live = alive.has(`${x},${y}`);
                  return (
                    <div
                      key={index}
                      className={cn(
                        'aspect-square',
                        center
                          ? 'bg-signal'
                          : live
                            ? 'bg-ink'
                            : 'bg-paper',
                      )}
                      title={`${x}, ${y}`}
                    />
                  );
                })}
              </div>

              <p className="mt-2 border-t border-line pt-1.5 text-[12px] min-[1700px]:text-[14px] leading-4 text-ink-faint">
                A live cell with 2 or 3 neighbours survives. A dead cell with exactly 3
                neighbours is born.
              </p>
            </>
          ) : (
            <div className="mt-2 flex flex-1 items-center justify-center border border-dashed border-line px-3 text-center text-[12px] min-[1700px]:text-[14px] text-ink-faint">
              Hover a grid cell to see its coordinates, state, and eight neighbours.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
