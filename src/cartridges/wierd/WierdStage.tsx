import { Compass, Layers } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { WierdMachineState } from './interpreter';

interface WierdStageProps {
  state: WierdMachineState;
  output: string;
}

function point(angle: number, radius: number) {
  const radians = (angle * Math.PI) / 180;
  return { x: 50 + Math.cos(radians) * radius, y: 60 + Math.sin(radians) * radius };
}

function arcPath(from: number, to: number, radius: number): string {
  const start = point(from, radius);
  const end = point(to, radius);
  let delta = to - from;
  while (delta <= -180) delta += 360;
  while (delta > 180) delta -= 360;
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 0 ${delta > 0 ? 1 : 0} ${end.x} ${end.y}`;
}

export function WierdStage({ state }: WierdStageProps) {
  const reversed = [...state.stack].reverse();
  const incomingAngle = state.incoming
    ? (Math.atan2(state.incoming.dy, state.incoming.dx) * 180) / Math.PI
    : null;
  const outgoingAngle = state.outgoing
    ? (Math.atan2(state.outgoing.dy, state.outgoing.dx) * 180) / Math.PI
    : null;

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction ? `Last bend: ${state.lastAction.label}` : 'Wierd path idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
        <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">ip {state.ip.x},{state.ip.y}</span>
      </div>

      <div className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
        {[
          ['angle', state.angle === null ? '-' : `${state.angle}°`],
          ['command', state.command ?? '-'],
          ['stack', `${state.stack.length}`],
          ['path', `${state.grid.join('').split('#').length - 1} # cells`],
        ].map(([label, value]) => (
          <div key={label} className="bg-panel px-2.5 py-2">
            <div className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">{label}</div>
            <div className="mt-0.5 truncate font-mono text-[12px] min-[1700px]:text-[14px] text-ink">{value}</div>
          </div>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-[minmax(0,1fr)_210px]">
        <section className="flex min-h-[240px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Vector path grid</span>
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
                        'flex h-full w-full min-h-0 min-w-0 items-center justify-center border border-line/30 font-mono text-[clamp(10px,2vw,20px)]',
                        active
                          ? 'bg-signal text-panel'
                          : char === '#'
                            ? 'bg-ochre/20 text-ochre'
                            : 'bg-console text-console-text/25',
                      )}
                      title={`${x}, ${y}: ${char}`}
                    >
                      {char === ' ' ? '' : char}
                    </div>
                  );
                }),
              )}
            </div>
          </div>
        </section>

        <div className="flex min-h-0 flex-col gap-2.5">
          <section className="border border-line bg-panel p-2.5">
            <div className="flex items-center gap-2">
              <Compass className="h-3.5 w-3.5 text-ink-faint" />
              <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Angle protractor</span>
              <span className="ml-auto font-mono text-[10px] text-signal">
                {state.angle === null ? '-' : `${state.angle}°`}
              </span>
            </div>

            <svg viewBox="0 0 100 100" className="mt-1 h-32 w-full" aria-hidden="true">
              <circle
                cx="50"
                cy="60"
                r="30"
                fill="none"
                stroke="var(--color-line)"
                strokeWidth="0.6"
                strokeDasharray="2 2"
              />
              {incomingAngle !== null && (
                <line
                  x1="50"
                  y1="60"
                  x2={point(incomingAngle, 30).x}
                  y2={point(incomingAngle, 30).y}
                  stroke="var(--color-blueprint)"
                  strokeWidth="1.4"
                />
              )}
              {outgoingAngle !== null && (
                <line
                  x1="50"
                  y1="60"
                  x2={point(outgoingAngle, 30).x}
                  y2={point(outgoingAngle, 30).y}
                  stroke="var(--color-moss)"
                  strokeWidth="1.4"
                />
              )}
              {incomingAngle !== null && outgoingAngle !== null && (
                <path
                  d={arcPath(incomingAngle, outgoingAngle, 19)}
                  fill="none"
                  stroke="var(--color-signal)"
                  strokeWidth="0.8"
                />
              )}
              <circle cx="50" cy="60" r="1.8" fill="var(--color-ink)" />
              <text x="50" y="88" textAnchor="middle" fontSize="5" fill="var(--color-ink-faint)">
                {state.command ?? 'no command'}
              </text>
            </svg>
          </section>

          <section className="flex min-h-[160px] flex-1 flex-col border border-line bg-panel p-2.5">
            <div className="flex items-center gap-2">
              <Layers className="h-3.5 w-3.5 text-ink-faint" />
              <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Stack</span>
              <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">{state.stack.length}</span>
            </div>
            <div className="mt-2 flex min-h-0 flex-1 flex-col justify-end gap-1 overflow-y-auto pr-1">
              {reversed.length === 0 ? (
                <div className="m-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">empty</div>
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
                    <span>{value}</span>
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
