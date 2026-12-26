import { Fish, Layers } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { FishMachineState } from './interpreter';

interface FishStageProps {
  state: FishMachineState;
  output: string;
}

const DIR_NAMES = ['E', 'S', 'W', 'N'];

function charClass(char: string): string {
  if ('><^v/\\_|#?'.includes(char)) return 'text-blueprint';
  if (/[0-9a-f]/.test(char)) return 'text-moss';
  if ('+-*:~$rl&'.includes(char)) return 'text-ochre';
  if ('no;'.includes(char)) return 'text-signal';
  return 'text-console-text/70';
}

export function FishStage({ state }: FishStageProps) {
  const reversed = [...state.stack].reverse();

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction ? `${state.lastAction.char}: ${state.lastAction.detail}` : 'Fish idle'}
        </span>
        <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
          ip {state.ip.x},{state.ip.y} facing {DIR_NAMES[state.direction]}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
        {[
          ['ip', `${state.ip.x},${state.ip.y}`],
          ['direction', DIR_NAMES[state.direction]],
          ['stack', `${state.stack.length}`],
          ['register', `${state.register}`],
        ].map(([label, value]) => (
          <div key={label} className="bg-panel px-2.5 py-2">
            <div className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">{label}</div>
            <div className="mt-0.5 font-mono text-[12px] min-[1700px]:text-[14px] text-ink">{value}</div>
          </div>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-[minmax(0,1fr)_190px]">
        <section className="flex min-h-[240px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <Fish className="h-3.5 w-3.5 text-ink-faint" />
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Oceanic grid</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
              {state.width} by {state.height}
            </span>
          </div>

          <div className="mt-2 flex min-h-0 flex-1 bg-console p-2">
            <div
              className="grid h-full w-full gap-px"
              style={{
                gridTemplateColumns: `repeat(${Math.max(1, state.width)}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${Math.max(1, state.height)}, minmax(0, 1fr))`,
              }}
            >
              {state.grid.flatMap((row, y) =>
                row.split('').map((char, x) => {
                  const active = state.ip.x === x && state.ip.y === y;
                  return (
                    <div
                      key={`${x}-${y}`}
                      className={cn(
                        'relative flex h-full w-full min-h-0 min-w-0 items-center justify-center bg-console font-mono text-[clamp(8px,1.4vw,12px)]',
                        active ? 'bg-signal text-panel' : charClass(char),
                      )}
                      title={`${x}, ${y}: ${char}`}
                    >
                      {char === ' ' ? '·' : char}
                      {active && (
                        <span className="absolute -right-1 -top-1 bg-panel px-0.5 text-[7px] leading-none text-signal">
                          {DIR_NAMES[state.direction]}
                        </span>
                      )}
                    </div>
                  );
                }),
              )}
            </div>
          </div>

          <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 border-t border-line pt-1.5 text-[11px] min-[1700px]:text-[13px] text-ink-faint">
            <span className="text-blueprint">direction or mirror</span>
            <span className="text-moss">hex digit</span>
            <span className="text-ochre">stack or math</span>
            <span className="text-signal">output or halt</span>
          </div>
        </section>

        <div className="flex min-h-0 flex-col gap-2.5">
          <section className="border border-line bg-panel p-2.5">
            <div className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Register capsule</div>
            <div className="mt-1.5 flex items-center justify-between border border-moss bg-moss/10 px-2 py-1.5 text-moss">
              <span className="text-[12px] min-[1700px]:text-[14px]">&amp;</span>
              <span className="font-mono text-lg font-semibold">{state.register}</span>
            </div>
          </section>

          <section className="flex min-h-[180px] flex-1 flex-col border border-line bg-panel p-2.5">
            <div className="flex items-center gap-2">
              <Layers className="h-3.5 w-3.5 text-ink-faint" />
              <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">LIFO stack</span>
              <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">top first</span>
            </div>

            <div className="mt-2 flex min-h-0 flex-1 flex-col justify-end gap-1 overflow-y-auto pr-1">
              {reversed.length === 0 ? (
                <div className="m-auto border border-dashed border-line px-3 py-4 text-center text-[12px] min-[1700px]:text-[14px] text-ink-faint">
                  The stack is empty.
                </div>
              ) : (
                reversed.map((value, index) => (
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
        </div>
      </div>
    </div>
  );
}
