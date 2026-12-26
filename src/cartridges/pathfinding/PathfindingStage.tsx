import { Route } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../../utils/cn';
import type { PathfindingMachineState } from './interpreter';

interface PathfindingStageProps {
  state: PathfindingMachineState;
  output: string;
}

export function PathfindingStage({ state }: PathfindingStageProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const open = new Set(state.open.map((node) => `${node.x},${node.y}`));
  const closed = new Set(state.closed);
  const path = new Set(state.path.map((node) => `${node.x},${node.y}`));
  const endKey = state.end ? `${state.end.x},${state.end.y}` : null;
  const pathCost = state.found && endKey ? state.gScore[endKey] : null;
  const inspected = selected ? selected.split(',').map(Number) : null;
  const inspectedKey = inspected ? `${inspected[0]},${inspected[1]}` : null;

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction?.detail ?? 'Pathfinder idle'}
        </span>
        {state.found && (
          <span className="ml-auto border border-moss px-1.5 py-0.5 text-[11px] min-[1700px]:text-[13px] text-moss">
            path cost {pathCost}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
        {[
          ['algorithm', state.algorithm === 'astar' ? 'A*' : 'Dijkstra'],
          ['open', `${state.open.length}`],
          ['visited', `${state.closed.length}`],
          ['path', state.found ? `${state.path.length} cells` : 'pending'],
        ].map(([label, value]) => (
          <div key={label} className="bg-panel px-2.5 py-2">
            <div className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">{label}</div>
            <div className="mt-0.5 truncate font-mono text-[12px] min-[1700px]:text-[14px] text-ink">{value}</div>
          </div>
        ))}
      </div>

      <section className="flex min-h-[260px] flex-1 flex-col border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <Route className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Weighted grid</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            {state.width} by {state.height}
          </span>
        </div>

        <div className="mt-2 flex min-h-0 flex-1 flex-col">
          <div
            className="grid flex-1 gap-px border border-line bg-line"
            style={{
              gridTemplateColumns: `repeat(${Math.max(1, state.width)}, minmax(0, 1fr))`,
              gridAutoRows: 'minmax(28px, 1fr)',
            }}
          >
            {state.grid.flatMap((row, y) =>
              row.split('').map((char, x) => {
                const key = `${x},${y}`;
                const isOpen = open.has(key);
                const isClosed = closed.has(key);
                const isPath = path.has(key);
                const isCurrent = state.current?.x === x && state.current?.y === y;
                const isStart = state.start?.x === x && state.start?.y === y;
                const isEnd = state.end?.x === x && state.end?.y === y;
                const isSelected = selected === key;
                const g = state.gScore[key];
                const f = state.fScore[key];
                return (
                  <div
                    key={key}
                    onMouseEnter={() => setSelected(key)}
                    onClick={() => setSelected(key)}
                    className={cn(
                      'flex min-h-0 min-w-0 flex-col items-center justify-center border border-transparent px-0.5 text-center',
                      char === '#'
                        ? 'bg-console text-console-text'
                        : isPath
                          ? 'bg-moss text-panel'
                          : isClosed
                            ? 'bg-blueprint/10 text-blueprint'
                            : isOpen
                              ? 'bg-ochre/15 text-ochre'
                              : char === '~'
                                ? 'bg-ochre/10 text-ochre'
                                : isStart
                                  ? 'bg-signal-soft text-signal'
                                  : isEnd
                                    ? 'bg-moss/10 text-moss'
                                    : 'bg-paper text-ink-soft',
                      isCurrent && 'ring-1 ring-inset ring-signal',
                      isSelected && 'outline outline-1 outline-ink',
                    )}
                    title={`${x}, ${y}: ${char}${g !== undefined ? `, g=${g}, f=${f}` : ''}`}
                  >
                    <span className="text-[8px] leading-none opacity-80">
                      {char === '.' ? '' : char}
                    </span>
                    {g !== undefined && (
                      <span className="mt-0.5 font-mono text-[7px] leading-none">
                        {g}/{f}
                      </span>
                    )}
                  </div>
                );
              }),
            )}
          </div>

          <div className="mt-1 min-h-8 border-t border-line pt-1 text-[12px] min-[1700px]:text-[14px] text-ink-soft">
            {inspected && inspectedKey ? (
              <>
                cell ({inspected[0]}, {inspected[1]}): terrain{' '}
                <span className="font-mono">{state.grid[inspected[1]]?.[inspected[0]] ?? '?'}</span>
                , g <span className="font-mono">{state.gScore[inspectedKey] ?? '-'}</span>, f{' '}
                <span className="font-mono">{state.fScore[inspectedKey] ?? '-'}</span>,{' '}
                {path.has(inspectedKey)
                  ? 'optimal path'
                  : closed.has(inspectedKey)
                    ? 'visited'
                    : open.has(inspectedKey)
                      ? 'frontier'
                      : 'unvisited'}
              </>
            ) : (
              'Hover or tap a cell to inspect its g and f scores.'
            )}
          </div>
        </div>
      </section>

      <section className="border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2 text-[12px] min-[1700px]:text-[14px] text-ink-soft">
          <span>Priority queue</span>
          <span className="ml-auto">{state.open.length} items</span>
        </div>
        <div className="mt-1 flex gap-1 overflow-x-auto pb-1">
          {state.open.length === 0 ? (
            <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">The open set is empty.</span>
          ) : (
            [...state.open]
              .sort((left, right) => left.f - right.f || left.y - right.y || left.x - right.x)
              .map((node, index) => (
                <span
                  key={`${node.x},${node.y}`}
                  className={cn(
                    'shrink-0 border px-1.5 py-0.5 font-mono text-[9px]',
                    index === 0
                      ? 'border-signal bg-signal text-panel'
                      : 'border-line bg-paper text-ink-soft',
                  )}
                >
                  ({node.x},{node.y}) f={node.f}
                </span>
              ))
          )}
        </div>
      </section>
    </div>
  );
}
