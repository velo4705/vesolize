import { Hash } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { CuckooMachineState } from './interpreter';

interface CuckooStageProps {
  state: CuckooMachineState;
  output: string;
}

function slotClass(
  key: string | null,
  activeHash: boolean,
  bounce: boolean,
): string {
  if (bounce) return 'border-signal bg-signal-soft text-signal';
  if (activeHash) return 'border-blueprint bg-blueprint/5 text-blueprint';
  if (key) return 'border-line bg-paper text-ink';
  return 'border-line bg-panel text-ink-faint';
}

export function CuckooStage({ state }: CuckooStageProps) {
  const occupied = state.t1.filter(Boolean).length + state.t2.filter(Boolean).length;
  const fromSlots = new Set(
    state.bounces.map((bounce) => `T${bounce.fromTable}:${bounce.fromSlot}`),
  );
  const toSlots = new Set(
    state.bounces.map((bounce) => `T${bounce.toTable}:${bounce.toSlot}`),
  );

  const renderTable = (table: 1 | 2, slots: Array<string | null>) => (
    <section className="flex min-h-[260px] min-w-0 flex-col border border-line bg-panel p-2">
      <div className="flex items-center gap-2 border-b border-line pb-1 text-[12px] min-[1700px]:text-[14px] text-ink-soft">
        <Hash className="h-3 w-3 text-ink-faint" />
        <span>T{table}</span>
        <span className="ml-auto font-mono text-ink-faint">
          h{table}={table === 1 ? (state.h1 ?? '-') : (state.h2 ?? '-')}
        </span>
      </div>
      <div className="mt-1 grid min-h-0 flex-1 grid-rows-8 gap-1">
        {slots.map((key, index) => (
          <div
            key={index}
            className={cn(
              'flex min-h-7 items-center gap-2 border px-1.5',
              slotClass(
                key,
                (table === 1 ? state.h1 : state.h2) === index,
                fromSlots.has(`T${table}:${index}`) || toSlots.has(`T${table}:${index}`),
              ),
            )}
          >
            <span className="w-4 shrink-0 text-[8px] text-ink-faint">{index}</span>
            <span className="min-w-0 flex-1 truncate font-mono text-[10px]">
              {key ?? 'empty'}
            </span>
          </div>
        ))}
      </div>
    </section>
  );

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction?.detail ?? 'Cuckoo table idle'}
        </span>
        <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
          key {state.key ?? '-'}
        </span>
        {state.found !== null && (
          <span
            className={cn(
              'border px-1.5 py-0.5 text-[11px] min-[1700px]:text-[13px]',
              state.found ? 'border-moss text-moss' : 'border-signal text-signal',
            )}
          >
            {state.found ? 'found' : 'missing'}
          </span>
        )}
        {state.cycle && (
          <span className="border border-signal bg-signal-soft px-1.5 py-0.5 text-[11px] min-[1700px]:text-[13px] text-signal">
            rehash cycle
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
        {[
          ['operation', state.operation ?? '-'],
          ['load factor', `${Math.round((occupied / 16) * 100)}%`],
          ['kicks', `${state.bounces.length}`],
          ['h1 / h2', `${state.h1 ?? '-'} / ${state.h2 ?? '-'}`],
        ].map(([label, value]) => (
          <div key={label} className="bg-panel px-2.5 py-2">
            <div className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">{label}</div>
            <div className="mt-0.5 truncate font-mono text-[12px] min-[1700px]:text-[14px] text-ink">{value}</div>
          </div>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_64px_minmax(0,1fr)] gap-1">
        {renderTable(1, state.t1)}

        <div className="relative min-h-0 border border-line bg-panel">
          <div className="absolute inset-0 text-[8px] text-ink-faint">
            <div className="flex h-full flex-col items-center justify-center gap-1">
              <span>kick</span>
              <span>chain</span>
            </div>
          </div>
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            {state.bounces.map((bounce, index) => {
              const y1 = ((bounce.fromSlot + 0.5) / 8) * 100;
              const y2 = ((bounce.toSlot + 0.5) / 8) * 100;
              const x1 = bounce.fromTable === 1 ? 8 : 92;
              const x2 = bounce.toTable === 1 ? 8 : 92;
              const midY = (y1 + y2) / 2 + (index % 3 - 1) * 8;
              return (
                <path
                  key={index}
                  d={`M ${x1} ${y1} Q 50 ${midY} ${x2} ${y2}`}
                  fill="none"
                  stroke="var(--color-signal)"
                  strokeWidth="0.8"
                  strokeDasharray="2 1.5"
                  vectorEffect="non-scaling-stroke"
                  opacity={0.8}
                />
              );
            })}
          </svg>
        </div>

        {renderTable(2, state.t2)}
      </div>

      <section className="border border-line bg-panel p-2.5">
        <div className="text-[12px] min-[1700px]:text-[14px] text-ink-soft">Eviction chain</div>
        <div className="mt-1 flex flex-wrap gap-1">
          {state.bounces.length === 0 ? (
            <span className="text-[11px] min-[1700px]:text-[13px] text-ink-faint">No kicks on this step.</span>
          ) : (
            state.bounces.map((bounce, index) => (
              <span
                key={`${bounce.key}-${index}`}
                className="border border-signal bg-signal-soft px-1.5 py-0.5 text-[11px] min-[1700px]:text-[13px] text-signal"
              >
                {bounce.key}: T{bounce.fromTable}[{bounce.fromSlot}] to T
                {bounce.toTable}[{bounce.toSlot}]
              </span>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
