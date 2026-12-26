import { cn } from '../../utils/cn';
import type { TurtleMachineState } from './interpreter';

interface TurtleStackStageProps {
  state: TurtleMachineState;
  output: string;
}

export function TurtleStackStage({ state }: TurtleStackStageProps) {
  const points = [
    ...state.segments.flatMap((segment) => [
      { x: segment.x1, y: segment.y1 },
      { x: segment.x2, y: segment.y2 },
    ]),
    { x: state.turtle.x, y: state.turtle.y },
  ];
  const minX = Math.min(...points.map((point) => point.x)) - 10;
  const maxX = Math.max(...points.map((point) => point.x)) + 10;
  const minY = Math.min(...points.map((point) => point.y)) - 10;
  const maxY = Math.max(...points.map((point) => point.y)) + 10;
  const viewBox = `${minX} ${minY} ${Math.max(20, maxX - minX)} ${Math.max(20, maxY - minY)}`;

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction?.detail ?? 'Turtle idle'}
        </span>
        <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
          {state.segments.length} segments
        </span>
      </div>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-[minmax(0,1fr)_180px]">
        <section className="flex min-h-[260px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Vector drawing canvas</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">SVG</span>
          </div>
          <div className="mt-2 min-h-0 flex-1 border border-line bg-paper p-2">
            <svg viewBox={viewBox} className="h-full w-full" aria-hidden="true">
              {state.segments.map((segment, index) => (
                <line
                  key={index}
                  x1={segment.x1}
                  y1={segment.y1}
                  x2={segment.x2}
                  y2={segment.y2}
                  stroke="var(--color-moss)"
                  strokeWidth="1.5"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
              <g transform={`translate(${state.turtle.x} ${state.turtle.y}) rotate(${state.turtle.heading})`}>
                <polygon
                  points="0,-4 8,0 0,4"
                  fill="var(--color-signal)"
                  stroke="var(--color-panel)"
                  strokeWidth="0.5"
                />
              </g>
            </svg>
          </div>
        </section>

        <section className="flex min-h-[180px] flex-col border border-line bg-panel p-2.5">
          <div className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Turtle state</div>
          <div className="mt-1.5 space-y-1 text-[12px] min-[1700px]:text-[14px] text-ink-soft">
            {[
              ['x', state.turtle.x.toFixed(1)],
              ['y', state.turtle.y.toFixed(1)],
              ['heading', `${state.turtle.heading.toFixed(1)}°`],
              ['pen', state.turtle.penDown ? 'down' : 'up'],
              ['segments', `${state.segments.length}`],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between border-b border-line pb-1 last:border-b-0">
                <span className="text-ink-faint">{label}</span>
                <span className="font-mono text-ink">{value}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2 text-[12px] min-[1700px]:text-[14px] text-ink-soft">
          <span>Parameter stack</span>
          <span className="ml-auto">{state.stack.length} items</span>
        </div>
        <div className="mt-1 flex min-h-8 gap-1 overflow-x-auto pb-1">
          {state.stack.length === 0 ? (
            <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">empty</span>
          ) : (
            state.stack.map((value, index) => (
              <span
                key={index}
                className={cn(
                  'shrink-0 border px-1.5 py-0.5 font-mono text-[10px]',
                  index === state.stack.length - 1
                    ? 'border-signal bg-signal text-panel'
                    : 'border-line bg-paper text-ink-soft',
                )}
              >
                {value}
              </span>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
