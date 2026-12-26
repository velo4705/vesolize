import { Compass, MemoryStick } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { HexagonyMachineState } from './interpreter';

interface HexagonyStageProps {
  state: HexagonyMachineState;
  output: string;
}

const SIZE = 10;
const DIRECTIONS = ['E', 'SE', 'SW', 'W', 'NW', 'NE'];

function centerOf(q: number, r: number): { x: number; y: number } {
  return {
    x: SIZE * Math.sqrt(3) * (q + r / 2),
    y: SIZE * 1.5 * r,
  };
}

export function HexagonyStage({ state }: HexagonyStageProps) {
  const polygons = state.grid.map((cell) => {
    const center = centerOf(cell.q, cell.r);
    const points = Array.from({ length: 6 }, (_, index) => {
      const angle = (Math.PI / 180) * (60 * index + 30);
      return `${center.x + SIZE * Math.cos(angle)},${center.y + SIZE * Math.sin(angle)}`;
    }).join(' ');
    return { ...cell, center, points };
  });

  const allPoints = polygons.flatMap((cell) =>
    cell.points.split(' ').map((point) => point.split(',').map(Number)),
  );
  const minX = allPoints.length ? Math.min(...allPoints.map((point) => point[0])) - 4 : -20;
  const maxX = allPoints.length ? Math.max(...allPoints.map((point) => point[0])) + 4 : 20;
  const minY = allPoints.length ? Math.min(...allPoints.map((point) => point[1])) - 4 : -20;
  const maxY = allPoints.length ? Math.max(...allPoints.map((point) => point[1])) + 4 : 20;
  const viewBox = `${minX} ${minY} ${maxX - minX} ${maxY - minY}`;

  const compassSlots: Array<{ direction: number | null; label: string }> = [
    { direction: 4, label: 'NW' },
    { direction: null, label: '' },
    { direction: 5, label: 'NE' },
    { direction: 3, label: 'W' },
    { direction: null, label: 'IP' },
    { direction: 0, label: 'E' },
    { direction: 2, label: 'SW' },
    { direction: null, label: '' },
    { direction: 1, label: 'SE' },
  ];

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction ? `Last cell: ${state.lastAction.label}` : 'Hexagon idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
        <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">
          ip {state.ip.q},{state.ip.r}
        </span>
      </div>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-[minmax(0,1fr)_210px]">
        <section className="flex min-h-[260px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Honeycomb</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
              radius {state.radius}
            </span>
          </div>
          <div className="mt-2 min-h-0 flex-1 overflow-hidden border border-line bg-paper p-1">
            <svg
              viewBox={viewBox}
              className="h-full w-full"
              preserveAspectRatio="xMidYMid meet"
              aria-hidden="true"
            >
              {polygons.map((cell) => {
                const active = cell.q === state.ip.q && cell.r === state.ip.r;
                const empty = cell.char === '.';
                return (
                  <g key={`${cell.q},${cell.r}`}>
                    <polygon
                      points={cell.points}
                      fill={
                        active
                          ? 'var(--color-signal)'
                          : empty
                            ? 'var(--color-panel)'
                            : 'var(--color-paper)'
                      }
                      stroke="var(--color-line)"
                      strokeWidth="0.7"
                    />
                    {!empty && (
                      <text
                        x={cell.center.x}
                        y={cell.center.y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize={SIZE * 0.9}
                        fill={active ? 'var(--color-panel)' : 'var(--color-ink)'}
                        fontFamily="var(--font-mono)"
                      >
                        {cell.char}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </section>

        <div className="flex min-h-0 flex-col gap-2.5">
          <section className="border border-line bg-panel p-2.5">
            <div className="flex items-center gap-2">
              <Compass className="h-3.5 w-3.5 text-ink-faint" />
              <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Compass</span>
              <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
                {DIRECTIONS[state.direction]}
              </span>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-1">
              {compassSlots.map((slot, index) => (
                <div
                  key={index}
                  className={cn(
                    'flex h-8 items-center justify-center border text-[11px] min-[1700px]:text-[13px]',
                    slot.direction === null
                      ? 'border-transparent text-ink-faint'
                      : slot.direction === state.direction
                        ? 'border-signal bg-signal text-panel'
                        : 'border-line bg-paper text-ink-soft',
                  )}
                >
                  {slot.direction === null ? (
                    slot.label === 'IP' ? (
                      <span
                        className="inline-block text-[13px] min-[1700px]:text-[15px]"
                        style={{ transform: `rotate(${90 + state.direction * 60}deg)` }}
                      >
                        ↑
                      </span>
                    ) : (
                      slot.label
                    )
                  ) : (
                    slot.label
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="flex min-h-[180px] flex-1 flex-col border border-line bg-panel p-2.5">
            <div className="flex items-center gap-2">
              <MemoryStick className="h-3.5 w-3.5 text-ink-faint" />
              <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Hex memory</span>
              <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
                dir {state.memoryDirection > 0 ? '+1' : '-1'}
              </span>
            </div>
            <div className="mt-2 grid flex-1 grid-cols-2 gap-1">
              {state.memory.map((value, index) => (
                <div
                  key={index}
                  className={cn(
                    'flex min-h-10 flex-col items-center justify-center border px-1',
                    index === state.memoryPointer
                      ? 'border-signal bg-signal-soft text-signal'
                      : 'border-line bg-paper text-ink-soft',
                  )}
                >
                  <span className="text-[8px] opacity-70">#{index}</span>
                  <span className="font-mono text-[12px] min-[1700px]:text-[14px]">{value}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
