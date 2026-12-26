import { Network } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { DeadlockMachineState } from './interpreter';

interface DeadlockStageProps {
  state: DeadlockMachineState;
  output: string;
}

function positions(items: string[], x: number): Record<string, { x: number; y: number }> {
  return Object.fromEntries(
    items.map((item, index) => [
      item,
      {
        x,
        y: items.length === 1 ? 50 : 18 + (index * 64) / Math.max(1, items.length - 1),
      },
    ]),
  );
}

export function DeadlockStage({ state }: DeadlockStageProps) {
  const threadPos = positions(state.threads, 20);
  const mutexPos = positions(state.mutexes, 80);
  const cycle = new Set(state.deadlockCycle ?? []);
  const pos = { ...threadPos, ...mutexPos };

  const edges = [
    ...Object.entries(state.owners).map(([mutex, thread]) => ({
      from: mutex,
      to: thread,
      kind: 'held' as const,
    })),
    ...Object.entries(state.waiting).map(([thread, mutex]) => ({
      from: thread,
      to: mutex,
      kind: 'wait' as const,
    })),
  ];

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction?.detail ?? 'Lock graph idle'}
        </span>
        <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
          {state.threads.length} threads, {state.mutexes.length} mutexes
        </span>
      </div>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-[minmax(0,1fr)_240px]">
        <section className="flex min-h-[280px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <Network className="h-3.5 w-3.5 text-ink-faint" />
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Resource allocation graph</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">bipartite</span>
          </div>

          <div className="mt-2 min-h-0 flex-1 border border-line bg-paper p-2">
            {state.threads.length === 0 && state.mutexes.length === 0 ? (
              <div className="flex h-full min-h-[160px] items-center justify-center text-[13px] min-[1700px]:text-[15px] text-ink-faint">
                No threads or mutexes yet.
              </div>
            ) : (
              <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
                <defs>
                  {[
                    ['dl-held', 'var(--color-moss)'],
                    ['dl-wait', 'var(--color-blueprint)'],
                    ['dl-cycle', 'var(--color-signal)'],
                  ].map(([id, color]) => (
                    <marker
                      key={id}
                      id={id}
                      viewBox="0 0 6 6"
                      refX="5"
                      refY="3"
                      markerWidth="4"
                      markerHeight="4"
                      orient="auto-start-reverse"
                    >
                      <path d="M0,0 L6,3 L0,6 z" fill={color} />
                    </marker>
                  ))}
                </defs>

                {edges.map((edge, index) => {
                  const from = pos[edge.from];
                  const to = pos[edge.to];
                  if (!from || !to) return null;
                  const dx = to.x - from.x;
                  const dy = to.y - from.y;
                  const length = Math.max(1, Math.hypot(dx, dy));
                  const endX = to.x - (dx / length) * 7;
                  const endY = to.y - (dy / length) * 7;
                  const startX = from.x + (dx / length) * 7;
                  const startY = from.y + (dy / length) * 7;
                  const inCycle = cycle.has(edge.from) && cycle.has(edge.to);
                  const color = inCycle
                    ? 'var(--color-signal)'
                    : edge.kind === 'held'
                      ? 'var(--color-moss)'
                      : 'var(--color-blueprint)';
                  return (
                    <line
                      key={index}
                      x1={startX}
                      y1={startY}
                      x2={endX}
                      y2={endY}
                      stroke={color}
                      strokeWidth={inCycle ? 1.2 : 0.8}
                      strokeDasharray={edge.kind === 'wait' ? '2 1.5' : undefined}
                      markerEnd={`url(#${inCycle ? 'dl-cycle' : edge.kind === 'held' ? 'dl-held' : 'dl-wait'})`}
                    />
                  );
                })}

                {state.threads.map((thread) => {
                  const point = threadPos[thread];
                  const inCycle = cycle.has(thread);
                  return (
                    <g key={thread}>
                      <circle
                        cx={point.x}
                        cy={point.y}
                        r="6"
                        fill="var(--color-panel)"
                        stroke={inCycle ? 'var(--color-signal)' : 'var(--color-line-strong)'}
                        strokeWidth={inCycle ? 1.2 : 0.7}
                      />
                      <text
                        x={point.x}
                        y={point.y + 1}
                        textAnchor="middle"
                        fontSize="3.4"
                        fill="var(--color-ink)"
                        fontFamily="var(--font-mono)"
                      >
                        {thread}
                      </text>
                    </g>
                  );
                })}

                {state.mutexes.map((mutex) => {
                  const point = mutexPos[mutex];
                  const inCycle = cycle.has(mutex);
                  return (
                    <g key={mutex}>
                      <rect
                        x={point.x - 6}
                        y={point.y - 6}
                        width="12"
                        height="12"
                        fill="var(--color-panel)"
                        stroke={inCycle ? 'var(--color-signal)' : 'var(--color-ochre)'}
                        strokeWidth={inCycle ? 1.2 : 0.7}
                      />
                      <text
                        x={point.x}
                        y={point.y + 1}
                        textAnchor="middle"
                        fontSize="3.2"
                        fill="var(--color-ink)"
                        fontFamily="var(--font-mono)"
                      >
                        {mutex}
                      </text>
                    </g>
                  );
                })}
              </svg>
            )}
          </div>

          <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 border-t border-line pt-1.5 text-[11px] min-[1700px]:text-[13px] text-ink-faint">
            <span className="text-moss">solid: held by</span>
            <span className="text-blueprint">dashed: waiting for</span>
            <span className="text-signal">red: cycle</span>
          </div>
        </section>

        <div className="flex min-h-0 flex-col gap-2.5">
          <section
            className={cn(
              'border p-2.5',
              state.deadlockCycle
                ? 'border-signal bg-signal-soft text-signal'
                : 'border-moss bg-moss/10 text-moss',
            )}
          >
            <div className="text-[13px] min-[1700px]:text-[15px] font-semibold">
              {state.deadlockCycle ? 'DEADLOCK DETECTED' : 'No deadlock'}
            </div>
            <div className="mt-1 break-words text-[11px] min-[1700px]:text-[13px] leading-4">
              {state.deadlockCycle
                ? state.deadlockCycle.join(' → ')
                : 'The wait-for graph has no cycle.'}
            </div>
          </section>

          <section className="flex min-h-[120px] flex-1 flex-col border border-line bg-panel p-2.5">
            <div className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Ownership</div>
            <div className="mt-1 space-y-1 overflow-y-auto text-[11px] min-[1700px]:text-[13px]">
              {Object.keys(state.owners).length === 0 ? (
                <span className="text-ink-faint">No mutex is held.</span>
              ) : (
                Object.entries(state.owners).map(([mutex, thread]) => (
                  <div
                    key={mutex}
                    className="flex justify-between border-b border-line pb-1 text-ink-soft last:border-b-0"
                  >
                    <span>{mutex}</span>
                    <span className="text-moss">held by {thread}</span>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="flex min-h-[120px] flex-1 flex-col border border-line bg-panel p-2.5">
            <div className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Waiting</div>
            <div className="mt-1 space-y-1 overflow-y-auto text-[11px] min-[1700px]:text-[13px]">
              {Object.keys(state.waiting).length === 0 ? (
                <span className="text-ink-faint">No thread is blocked.</span>
              ) : (
                Object.entries(state.waiting).map(([thread, mutex]) => (
                  <div
                    key={thread}
                    className="flex justify-between border-b border-line pb-1 text-ink-soft last:border-b-0"
                  >
                    <span>{thread}</span>
                    <span className="text-blueprint">waits for {mutex}</span>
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
