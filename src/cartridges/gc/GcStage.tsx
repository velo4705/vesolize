import { ArrowRight, Network } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { GcMachineState } from './interpreter';

interface GcStageProps {
  state: GcMachineState;
  output: string;
}

export function GcStage({ state }: GcStageProps) {
  const collected = state.objects.filter((object) => !object.alive).length;
  const marked = state.objects.filter((object) => object.alive && object.marked).length;
  const utilization = Math.min(1, state.heapUsed / state.heapCapacity);

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction?.label ?? 'Heap idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
        <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">phase {state.phase}</span>
      </div>

      <div className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
        {[
          ['alive', `${state.heapUsed}`],
          ['marked', `${marked}`],
          ['collected', `${collected}`],
          ['roots', `${state.roots.length}`],
        ].map(([label, value]) => (
          <div key={label} className="bg-panel px-2.5 py-2">
            <div className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">{label}</div>
            <div className="mt-0.5 font-mono text-[12px] min-[1700px]:text-[14px] text-ink">{value}</div>
          </div>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-[minmax(0,1fr)_210px]">
        <section className="flex min-h-[240px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <Network className="h-3.5 w-3.5 text-ink-faint" />
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Heap graph</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
              {state.objects.length} objects
            </span>
          </div>

          <div className="mt-2 grid min-h-0 flex-1 auto-rows-min grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
            {state.objects.length === 0 ? (
              <div className="col-span-full flex items-center justify-center border border-dashed border-line px-4 py-8 text-[13px] min-[1700px]:text-[15px] text-ink-faint">
                The heap is empty.
              </div>
            ) : (
              state.objects.map((object) => {
                const rootNames = state.roots
                  .filter((root) => root.objectId === object.id)
                  .map((root) => root.name);
                const active = state.activeNode === object.id;
                return (
                  <div
                    key={object.id}
                    className={cn(
                      'border px-2 py-1.5',
                      active
                        ? 'border-signal bg-signal-soft text-signal'
                        : !object.alive
                          ? 'border-dashed border-line bg-panel text-ink-faint'
                          : object.marked
                            ? 'border-moss bg-moss/10 text-moss'
                            : 'border-line bg-paper text-ink',
                    )}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[11px] min-[1700px]:text-[13px]">{object.id}</span>
                      <span className="truncate text-[12px] min-[1700px]:text-[14px] text-ink-soft">{object.label}</span>
                      <span className="ml-auto border border-current px-1 text-[8px]">
                        M{object.marked ? 1 : 0}
                      </span>
                    </div>

                    {rootNames.length > 0 && (
                      <div className="mt-1 flex flex-wrap gap-1">
                        {rootNames.map((name) => (
                          <span
                            key={name}
                            className="border border-ochre px-1 text-[8px] text-ochre"
                          >
                            root {name}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-1 space-y-0.5 border-t border-line pt-1">
                      {object.edges.length === 0 ? (
                        <div className="text-[8px] text-ink-faint">no outgoing pointers</div>
                      ) : (
                        object.edges.map((target) => (
                          <div
                            key={target}
                            className="flex items-center gap-1 font-mono text-[9px] text-ink-soft"
                          >
                            <ArrowRight className="h-2.5 w-2.5" />
                            {target}
                          </div>
                        ))
                      )}
                    </div>

                    {!object.alive && (
                      <div className="mt-1 text-[8px] text-signal">collected</div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <div className="mt-2 border-t border-line pt-1.5">
            <div className="flex items-center justify-between text-[11px] min-[1700px]:text-[13px] text-ink-faint">
              <span>Heap utilization</span>
              <span>
                {state.heapUsed} / {state.heapCapacity}
              </span>
            </div>
            <div className="mt-1 h-2 overflow-hidden bg-line">
              <div
                className="h-full origin-left bg-moss transition-transform duration-200"
                style={{ transform: `scaleX(${utilization})` }}
              />
            </div>
          </div>
        </section>

        <div className="flex min-h-0 flex-col gap-2.5">
          <section className="flex min-h-[130px] flex-1 flex-col border border-line bg-panel p-2.5">
            <div className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Mark stack</div>
            <div className="mt-1.5 min-h-0 flex-1 space-y-1 overflow-y-auto">
              {state.markStack.length === 0 ? (
                <div className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">Empty. Not marking.</div>
              ) : (
                [...state.markStack].reverse().map((id, index) => (
                  <div
                    key={`${id}-${index}`}
                    className={cn(
                      'border px-1.5 py-1 font-mono text-[10px]',
                      index === 0
                        ? 'border-moss bg-moss/10 text-moss'
                        : 'border-line bg-paper text-ink-soft',
                    )}
                  >
                    {id}
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="flex min-h-[130px] flex-1 flex-col border border-line bg-panel p-2.5">
            <div className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Handles</div>
            <div className="mt-1.5 min-h-0 flex-1 space-y-1 overflow-y-auto">
              {state.handles.length === 0 ? (
                <div className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">No live handles.</div>
              ) : (
                state.handles.map((handle) => (
                  <div
                    key={handle.name}
                    className="flex items-center justify-between border-b border-line pb-1 text-[12px] min-[1700px]:text-[14px] text-ink-soft last:border-b-0"
                  >
                    <span>{handle.name}</span>
                    <span className="font-mono text-ink">{handle.objectId}</span>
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
