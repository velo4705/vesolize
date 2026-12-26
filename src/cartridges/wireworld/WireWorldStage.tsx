import { Cpu } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { WireWorldMachineState } from './interpreter';

interface WireWorldStageProps {
  state: WireWorldMachineState;
  output: string;
}

export function WireWorldStage({ state }: WireWorldStageProps) {
  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction?.label ?? 'WireWorld idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
        <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">{state.width} by {state.height}</span>
      </div>

      <div className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
        {[
          ['generation', `${state.generation}`],
          ['heads', `${state.heads}`],
          ['tails', `${state.tails}`],
          ['copper', `${state.copper}`],
        ].map(([label, value]) => (
          <div key={label} className="bg-panel px-2.5 py-2">
            <div className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">{label}</div>
            <div className="mt-0.5 font-mono text-[12px] min-[1700px]:text-[14px] text-ink">{value}</div>
          </div>
        ))}
      </div>

      <section className="flex min-h-[260px] flex-1 flex-col border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <Cpu className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">PCB circuit grid</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">8-neighbor update</span>
        </div>

        <div className="mt-2 min-h-0 flex-1 overflow-hidden border border-line bg-console p-1">
          <div
            className="grid h-full w-full gap-px bg-line"
            style={{
              gridTemplateColumns: `repeat(${Math.max(1, state.width)}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${Math.max(1, state.height)}, minmax(0, 1fr))`,
            }}
          >
            {state.grid.flatMap((row, y) =>
              row.split('').map((char, x) => (
                <div
                  key={`${x}-${y}`}
                  className={cn(
                    'min-h-0 min-w-0',
                    char === 'H'
                      ? 'animate-pulse bg-blueprint'
                      : char === 't'
                        ? 'bg-signal/30'
                        : char === '#'
                          ? 'bg-ochre/40'
                          : 'bg-console',
                  )}
                  title={`${x}, ${y}: ${char}`}
                />
              )),
            )}
          </div>
        </div>

        <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 border-t border-line pt-1.5 text-[11px] min-[1700px]:text-[13px] text-ink-faint">
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 bg-blueprint" /> electron head
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 bg-signal/30" /> tail
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 bg-ochre/40" /> copper
          </span>
          <span className="ml-auto">H to t, t to #, # to H on 1 or 2 head neighbors</span>
        </div>
      </section>
    </div>
  );
}
