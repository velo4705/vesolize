import { Layers } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { SkipListMachineState } from './interpreter';

interface SkipListStageProps {
  state: SkipListMachineState;
  output: string;
}

const LEVELS = [3, 2, 1, 0];

export function SkipListStage({ state }: SkipListStageProps) {
  const nodeMap = new Map(state.nodes.map((node) => [node.id, node]));
  const path = new Set(state.path);

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction?.detail ?? 'Skip list idle'}
        </span>
        <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
          target {state.target ?? '-'}
        </span>
        {state.found !== null && (
          <span
            className={cn(
              'border px-1.5 py-0.5 text-[11px] min-[1700px]:text-[13px]',
              state.found ? 'border-moss text-moss' : 'border-signal text-signal',
            )}
          >
            {state.found ? 'found' : 'not found'}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
        {[
          ['levels', '4'],
          ['nodes', `${state.nodes.length}`],
          ['level', `L${state.currentLevel}`],
          ['phase', state.phase],
        ].map(([label, value]) => (
          <div key={label} className="bg-panel px-2.5 py-2">
            <div className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">{label}</div>
            <div className="mt-0.5 truncate font-mono text-[12px] min-[1700px]:text-[14px] text-ink">{value}</div>
          </div>
        ))}
      </div>

      <section className="flex min-h-[280px] flex-1 flex-col border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <Layers className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Multi-level index</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">L3 express to L0 base</span>
        </div>

        <div className="mt-2 grid min-h-0 flex-1 grid-rows-4 gap-1">
          {LEVELS.map((level) => {
            const chain: string[] = [];
            let cursor = state.headNext[level];
            let guard = 0;
            while (cursor && guard < state.nodes.length + 1) {
              chain.push(cursor);
              cursor = nodeMap.get(cursor)?.next[level] ?? null;
              guard += 1;
            }
            return (
              <div
                key={level}
                className={cn(
                  'flex min-h-0 items-center gap-2 border bg-paper px-2',
                  state.currentLevel === level ? 'border-signal' : 'border-line',
                )}
              >
                <span
                  className={cn(
                    'w-7 shrink-0 border px-1 py-0.5 text-center text-[11px] min-[1700px]:text-[13px]',
                    state.currentLevel === level
                      ? 'border-signal bg-signal text-panel'
                      : 'border-line text-ink-faint',
                  )}
                >
                  L{level}
                </span>

                <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto py-1">
                  <span className="shrink-0 border border-ink bg-ink px-1.5 py-0.5 text-[11px] min-[1700px]:text-[13px] text-panel">
                    H
                  </span>
                  <span className="shrink-0 text-[12px] min-[1700px]:text-[14px] text-ink-faint">→</span>
                  {chain.length === 0 ? (
                    <span className="shrink-0 text-[11px] min-[1700px]:text-[13px] text-ink-faint">∅</span>
                  ) : (
                    chain.map((id) => {
                      const node = nodeMap.get(id);
                      if (!node) return null;
                      const isCurrent = state.currentId === id;
                      const onPath = path.has(id);
                      const isTarget =
                        state.found === true && state.target !== null && node.key === state.target;
                      return (
                        <span key={id} className="flex shrink-0 items-center gap-1">
                          <span
                            className={cn(
                              'flex items-center gap-1 border px-1.5 py-0.5 text-[11px] min-[1700px]:text-[13px]',
                              isCurrent
                                ? 'border-signal bg-signal-soft text-signal'
                                : isTarget
                                  ? 'border-moss bg-moss/10 text-moss'
                                  : onPath
                                    ? 'border-blueprint bg-blueprint/5 text-blueprint'
                                    : 'border-line bg-panel text-ink-soft',
                            )}
                            title={`${id}, height ${node.height}`}
                          >
                            <span className="font-mono">{node.key}</span>
                            <span className="text-[7px] opacity-60">h{node.height}</span>
                          </span>
                          <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">→</span>
                        </span>
                      );
                    })
                  )}
                  <span className="shrink-0 text-[11px] min-[1700px]:text-[13px] text-ink-faint">∅</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-1.5 border-t border-line pt-1.5 text-[11px] min-[1700px]:text-[13px] leading-4 text-ink-faint">
          Search races right on upper levels and drops down when the next key is
          too large. Tower height is deterministic from the key, so Share links
          reproduce the same structure.
        </div>
      </section>
    </div>
  );
}
