import { GitBranch } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import type { TreeLangMachineState, TreeLangNodeView } from './interpreter';

interface TreeLangStageProps {
  state: TreeLangMachineState;
  output: string;
}

function findNode(node: TreeLangNodeView, id: number): TreeLangNodeView | null {
  if (node.id === id) return node;
  for (const child of node.children) {
    const found = findNode(child, id);
    if (found) return found;
  }
  return null;
}

export function TreeLangStage({ state }: TreeLangStageProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const returned = new Map(state.returned.map((entry) => [entry.id, entry.value]));
  const skipped = new Set(state.skipped);
  const onPath = new Set(state.callStack);
  const detail = findNode(state.tree, selected ?? state.activeNode ?? state.tree.id);

  const renderNode = (
    node: TreeLangNodeView,
    ancestorSkipped: boolean,
  ): ReactNode => {
    const isSkipped = ancestorSkipped || skipped.has(node.id);
    const active = state.activeNode === node.id;
    const returnedValue = returned.get(node.id);
    const path = onPath.has(node.id);
    const selectedNode = selected === node.id;

    return (
      <div key={node.id}>
        <button
          type="button"
          onClick={() => setSelected(node.id)}
          className={cn(
            'flex min-w-0 items-center gap-1.5 border px-2 py-1 text-left text-[12px] min-[1700px]:text-[14px] transition-colors',
            active
              ? 'border-signal bg-signal-soft text-signal'
              : isSkipped
                ? 'border-dashed border-line bg-panel text-ink-faint'
                : returnedValue !== undefined
                  ? 'border-moss bg-moss/10 text-moss'
                  : path
                    ? 'border-blueprint bg-blueprint/5 text-blueprint'
                    : 'border-line bg-paper text-ink-soft',
            selectedNode && 'ring-1 ring-signal ring-offset-1 ring-offset-panel',
          )}
        >
          <span className="font-mono">{node.label}</span>
          {returnedValue !== undefined && (
            <span className="border border-current px-1 text-[8px]">= {returnedValue}</span>
          )}
          {isSkipped && <span className="text-[8px]">skipped</span>}
        </button>

        {node.children.length > 0 && (
          <div className="ml-3">
            {node.children.map((child) => {
              const childSkipped = isSkipped || skipped.has(child.id);
              const childReturned = returned.has(child.id);
              const childOnPath = onPath.has(child.id);
              return (
                <div
                  key={child.id}
                  className={cn(
                    'mt-1 border-l pl-3',
                    childSkipped
                      ? 'border-line'
                      : childOnPath
                        ? 'border-signal'
                        : childReturned
                          ? 'border-moss'
                          : 'border-line',
                  )}
                >
                  {renderNode(child, childSkipped)}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction ? `${state.lastAction.label}: ${state.lastAction.detail}` : 'Tree loaded'}
        </span>
        <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
          depth {state.callStack.length}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-px border border-line bg-line">
        {[
          ['event', state.event],
          ['returned', `${state.returned.length}`],
          ['skipped', `${state.skipped.length}`],
        ].map(([label, value]) => (
          <div key={label} className="bg-panel px-2.5 py-2">
            <div className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">{label}</div>
            <div className="mt-0.5 font-mono text-[12px] min-[1700px]:text-[14px] text-ink">{value}</div>
          </div>
        ))}
      </div>

      <section className="flex min-h-[240px] flex-1 flex-col border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <GitBranch className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Node graph</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">post-order DFS</span>
        </div>

        <div className="mt-2 min-h-0 flex-1 overflow-auto border border-line bg-paper p-3">
          {renderNode(state.tree, false)}
        </div>
      </section>

      <section className="min-h-[92px] border border-line bg-panel p-2.5">
        <div className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">Node detail</div>
        {detail ? (
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] min-[1700px]:text-[14px] text-ink-soft">
            <span className="font-mono text-ink">{detail.label}</span>
            <span>id {detail.id}</span>
            <span>type {detail.type}</span>
            <span>{detail.children.length} children</span>
            <span
              className={cn(
                returned.has(detail.id) ? 'text-moss' : 'text-ink-faint',
              )}
            >
              {returned.has(detail.id) ? `returned ${returned.get(detail.id)}` : 'not returned yet'}
            </span>
            {skipped.has(detail.id) && <span className="text-signal">skipped</span>}
          </div>
        ) : (
          <p className="mt-1 text-[12px] min-[1700px]:text-[14px] text-ink-faint">Click a node to inspect it.</p>
        )}
      </section>
    </div>
  );
}
