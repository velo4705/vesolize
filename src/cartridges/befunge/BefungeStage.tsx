import { Compass, Layers, LayoutGrid } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { BefungeMachineState } from './interpreter';

const VIEW_WIDTH = 21;
const VIEW_HEIGHT = 15;

interface BefungeStageProps {
  state: BefungeMachineState;
  output: string;
}

function directionArrow(dx: number, dy: number): string {
  if (dx === 1) return '→';
  if (dx === -1) return '←';
  if (dy === 1) return '↓';
  return '↑';
}

export function BefungeStage({ state }: BefungeStageProps) {
  const startX = Math.max(0, Math.min(state.ip.x - Math.floor(VIEW_WIDTH / 2), state.width - VIEW_WIDTH));
  const startY = Math.max(0, Math.min(state.ip.y - Math.floor(VIEW_HEIGHT / 2), state.height - VIEW_HEIGHT));
  const arrow = directionArrow(state.direction.dx, state.direction.dy);
  const reversedStack = [...state.stack].reverse();

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction ? `Last action: ${state.lastAction.char}` : 'Playfield idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
      </div>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-[minmax(0,1fr)_minmax(0,190px)]">
        <section className="flex min-h-[250px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <LayoutGrid className="h-3.5 w-3.5 text-ink-faint" />
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Playfield</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
              ip {state.ip.x}, {state.ip.y}
            </span>
          </div>

          <div className="mt-2 flex min-h-0 flex-1 flex-col overflow-hidden">
            <div
              className="grid min-h-[220px] flex-1 gap-0.5"
              style={{
                gridTemplateColumns: `repeat(${VIEW_WIDTH}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${VIEW_HEIGHT}, minmax(0, 1fr))`,
              }}
            >
              {Array.from({ length: VIEW_HEIGHT }, (_, row) =>
                Array.from({ length: VIEW_WIDTH }, (_, column) => {
                  const x = startX + column;
                  const y = startY + row;
                  const char = state.grid[y]?.[x] ?? ' ';
                  const isIp = x === state.ip.x && y === state.ip.y;
                  const isLast = state.lastCell?.x === x && state.lastCell?.y === y;
                  const hasSource = char !== ' ';
                  return (
                    <div
                      key={`${x}-${y}`}
                      className={cn(
                        'relative flex min-h-5 items-center justify-center border font-mono text-[10px]',
                        isLast
                          ? 'border-signal bg-signal text-panel'
                          : isIp
                            ? 'border-signal bg-signal-soft text-signal'
                            : hasSource
                              ? 'border-line bg-paper text-ink'
                              : 'border-transparent bg-ink/[0.025] text-ink-faint/40',
                      )}
                      title={`(${x}, ${y}) ${JSON.stringify(char)}`}
                    >
                      {char === ' ' ? '·' : char}
                      {isIp && (
                        <span className="absolute -right-1 -top-1.5 bg-panel px-0.5 text-[8px] leading-none text-signal">
                          {arrow}
                        </span>
                      )}
                    </div>
                  );
                }),
              )}
            </div>
          </div>

          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 border-t border-line pt-1.5 text-[11px] min-[1700px]:text-[13px] text-ink-faint">
            <span className="text-signal">instruction pointer</span>
            <span>last cell</span>
            <span className="ml-auto">
              view {startX} to {startX + VIEW_WIDTH - 1}, {startY} to {startY + VIEW_HEIGHT - 1}
            </span>
          </div>
        </section>

        <div className="flex min-h-0 flex-col gap-2.5">
          <section className="flex min-h-[150px] flex-1 flex-col border border-line bg-panel p-2.5">
            <div className="flex items-center gap-2">
              <Layers className="h-3.5 w-3.5 text-ink-faint" />
              <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Stack</span>
              <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
                depth {state.stack.length}
              </span>
            </div>
            <div className="mt-1.5 min-h-0 flex-1 space-y-1 overflow-y-auto pr-1">
              {reversedStack.length === 0 ? (
                <div className="flex h-full items-center justify-center border border-dashed border-line px-3 text-center text-[12px] min-[1700px]:text-[14px] text-ink-faint">
                  The stack is empty.
                </div>
              ) : (
                reversedStack.map((value, index) => (
                  <div
                    key={`${index}-${value}`}
                    className={cn(
                      'flex items-center justify-between border px-2 py-1 font-mono text-[11px] min-[1700px]:text-[13px]',
                      index === 0
                        ? 'border-signal bg-signal text-panel'
                        : 'border-line bg-paper text-ink-soft',
                    )}
                  >
                    <span className={index === 0 ? 'text-panel' : 'text-ink-faint'}>
                      {index === 0 ? 'top' : index}
                    </span>
                    <span className="tabular-nums">{value}</span>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="border border-line bg-panel p-2.5">
            <div className="flex items-center gap-2">
              <Compass className="h-3.5 w-3.5 text-ink-faint" />
              <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Pointer</span>
            </div>
            <div className="mt-1.5 space-y-1 text-[12px] min-[1700px]:text-[14px] text-ink-soft">
              <div className="flex justify-between border-b border-line pb-1">
                <span>direction</span>
                <span className="text-signal">
                  {arrow} {state.direction.dx === 1 ? 'right' : state.direction.dx === -1 ? 'left' : state.direction.dy === 1 ? 'down' : 'up'}
                </span>
              </div>
              <div className="flex justify-between border-b border-line pb-1">
                <span>string mode</span>
                <span className={state.stringMode ? 'text-signal' : 'text-ink-faint'}>
                  {state.stringMode ? 'on' : 'off'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>input</span>
                <span className="text-ink-faint">
                  {state.inputIndex} / {state.inputLength}
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
