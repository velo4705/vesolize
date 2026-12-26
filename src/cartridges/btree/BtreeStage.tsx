import { GitBranch } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import type { BTreeMachineState, BTreeNodeView } from './interpreter';

interface BtreeStageProps {
  state: BTreeMachineState;
  output: string;
}

function leavesOf(node: BTreeNodeView | null): BTreeNodeView[] {
  if (!node) return [];
  if (node.leaf) return [node];
  return node.children.flatMap(leavesOf);
}

function heightOf(node: BTreeNodeView | null): number {
  if (!node) return 0;
  if (node.leaf) return 1;
  return 1 + Math.max(...node.children.map(heightOf));
}

function countKeys(node: BTreeNodeView | null): number {
  if (!node) return 0;
  return node.keys.length + node.children.reduce((sum, child) => sum + countKeys(child), 0);
}

export function BtreeStage({ state }: BtreeStageProps) {
  const path = new Set(state.path);
  const leaves = leavesOf(state.root);
  const compared = new Set(state.compared.map((entry) => `${entry.nodeId}:${entry.key}`));
  const recentlySplit = new Set(state.recentlySplit);

  const renderNode = (node: BTreeNodeView): ReactNode => {
    const active = state.activeNode === node.id;
    const onPath = path.has(node.id);
    return (
      <div key={node.id} className="flex flex-col items-center">
        <div
          className={cn(
            'flex w-[104px] flex-col border px-1 py-1',
            active
              ? 'border-signal bg-signal-soft text-signal'
              : node.leaf
                ? 'border-moss/60 bg-moss/5 text-ink'
                : 'border-line bg-paper text-ink-soft',
            onPath && !active && 'border-blueprint',
            recentlySplit.has(node.id) && 'animate-cell-pop',
          )}
        >
          <div className="flex items-center justify-between gap-1 text-[7px] text-ink-faint">
            <span>{node.id}</span>
            <span>{node.leaf ? 'leaf' : 'route'}</span>
          </div>
          <div className="mt-0.5 flex justify-center gap-px">
            {node.keys.length === 0 ? (
              <span className="text-[11px] min-[1700px]:text-[13px] text-ink-faint">empty</span>
            ) : (
              node.keys.map((key, index) => (
                <span
                  key={`${key}-${index}`}
                  className={cn(
                    'flex h-5 min-w-5 items-center justify-center border px-1 font-mono text-[10px]',
                    compared.has(`${node.id}:${key}`)
                      ? 'border-ochre bg-ochre/15 text-ochre'
                      : 'border-line bg-paper text-ink',
                  )}
                >
                  {key}
                </span>
              ))
            )}
          </div>
          {node.leaf && (
            <div className="mt-0.5 truncate text-center text-[7px] text-ink-faint">
              next {node.next ?? 'null'}
            </div>
          )}
        </div>

        {!node.leaf && node.children.length > 0 && (
          <div className="flex items-start justify-center gap-2">
            {node.children.map((child) => (
              <div key={child.id} className="flex flex-col items-center">
                <div
                  className={cn(
                    'h-3 w-px',
                    path.has(child.id) ? 'bg-signal' : 'bg-line',
                  )}
                />
                {renderNode(child)}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction?.label ?? 'B+ tree idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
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
          ['height', `${heightOf(state.root)}`],
          ['leaves', `${leaves.length}`],
          ['keys', `${countKeys(state.root)}`],
          ['phase', state.phase],
        ].map(([label, value]) => (
          <div key={label} className="bg-panel px-2.5 py-2">
            <div className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">{label}</div>
            <div className="mt-0.5 truncate font-mono text-[12px] min-[1700px]:text-[14px] text-ink">{value}</div>
          </div>
        ))}
      </div>

      <section className="flex min-h-[240px] flex-1 flex-col border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <GitBranch className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">B+ tree diagram</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">order 4, max 3 keys</span>
        </div>

        <div className="mt-2 min-h-0 flex-1 overflow-auto border border-line bg-paper p-4">
          {state.root ? (
            <div className="flex min-w-max justify-center">{renderNode(state.root)}</div>
          ) : (
            <div className="flex h-full min-h-[120px] items-center justify-center text-[13px] min-[1700px]:text-[15px] text-ink-faint">
              The tree is empty.
            </div>
          )}
        </div>
      </section>

      <section className="border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Leaf chain</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            range scan order
          </span>
        </div>

        <div className="mt-1.5 flex items-stretch gap-1 overflow-x-auto pb-1">
          {leaves.length === 0 ? (
            <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">No leaves.</span>
          ) : (
            leaves.map((leaf) => (
              <div key={leaf.id} className="flex shrink-0 items-center gap-1">
                <div
                  className={cn(
                    'border px-2 py-1 font-mono text-[10px]',
                    path.has(leaf.id)
                      ? 'border-signal bg-signal-soft text-signal'
                      : 'border-line bg-paper text-ink-soft',
                  )}
                >
                  <div className="text-[7px] text-ink-faint">{leaf.id}</div>
                  {leaf.keys.join(', ') || 'empty'}
                </div>
                <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">→</span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
