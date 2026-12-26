import { File, Folder, FolderOpen, Hash } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import type { PathwalkMachineState, PathwalkNodeView } from './interpreter';

interface PathWalkStageProps {
  state: PathwalkMachineState;
  output: string;
}

function findNode(nodes: PathwalkNodeView[], id: string | null): PathwalkNodeView | null {
  if (!id) return null;
  for (const node of nodes) {
    if (node.id === id) return node;
    const found = findNode(node.children, id);
    if (found) return found;
  }
  return null;
}

export function PathWalkStage({ state }: PathWalkStageProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const open = new Set(state.openFolders);
  const detail = findNode(state.roots, selected ?? state.activeNode);
  const depth = state.openFolders.length;

  const renderNode = (node: PathwalkNodeView, depthIndex: number): ReactNode => {
    const isOpen = node.kind === 'dir' && open.has(node.id);
    const active = state.activeNode === node.id;
    const isSelected = selected === node.id;
    const Icon = node.kind === 'file' ? File : isOpen ? FolderOpen : Folder;

    return (
      <div key={node.id}>
        <button
          type="button"
          onClick={() => setSelected(node.id)}
          className={cn(
            'flex w-full items-center gap-1.5 border-b border-line px-1.5 py-1 text-left text-[12px] min-[1700px]:text-[14px] transition-colors',
            active
              ? 'bg-signal-soft text-signal'
              : 'text-ink-soft hover:bg-board',
            isSelected && 'ring-1 ring-inset ring-signal',
          )}
          style={{ paddingLeft: 6 + depthIndex * 12 }}
        >
          <Icon
            className={cn(
              'h-3 w-3 shrink-0',
              node.kind === 'file'
                ? 'text-ink-faint'
                : isOpen
                  ? 'text-moss'
                  : 'text-ink-faint',
            )}
          />
          <span className="truncate">{node.name}{node.kind === 'dir' ? '/' : ''}</span>
          {node.kind === 'file' && (
            <span className="ml-auto border border-line px-1 text-[8px] text-ink-faint">
              {node.value}
            </span>
          )}
          {active && <span className="ml-auto text-[8px]">active</span>}
        </button>
        {node.children.map((child) => renderNode(child, depthIndex + 1))}
      </div>
    );
  };

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction?.detail ?? 'Filesystem idle'}
        </span>
        <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">event {state.event}</span>
      </div>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-[minmax(0,1fr)_210px]">
        <section className="flex min-h-[240px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <FolderOpen className="h-3.5 w-3.5 text-ink-faint" />
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">File explorer</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">open depth {depth}</span>
          </div>
          <div className="mt-2 min-h-0 flex-1 overflow-auto border border-line bg-paper">
            {state.roots.length === 0 ? (
              <div className="flex h-full min-h-[100px] items-center justify-center text-[13px] min-[1700px]:text-[15px] text-ink-faint">
                No folders.
              </div>
            ) : (
              state.roots.map((root) => renderNode(root, 0))
            )}
          </div>
        </section>

        <div className="flex min-h-0 flex-col gap-2.5">
          <section className="border border-line bg-panel p-2.5">
            <div className="flex items-center gap-2">
              <Hash className="h-3.5 w-3.5 text-ink-faint" />
              <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Variable</span>
            </div>
            <div className="mt-1.5 font-mono text-3xl font-semibold tabular-nums text-signal">
              {state.variable}
            </div>
            <div className="mt-1 flex justify-between text-[11px] min-[1700px]:text-[13px] text-ink-faint">
              <span>iteration {state.iteration}</span>
              <span>depth {depth}</span>
            </div>
          </section>

          <section className="flex min-h-[160px] flex-1 flex-col border border-line bg-panel p-2.5">
            <div className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Selection</div>
            {detail ? (
              <div className="mt-1.5 space-y-1 text-[12px] min-[1700px]:text-[14px] text-ink-soft">
                <div className="flex items-center gap-1.5">
                  {detail.kind === 'dir' ? (
                    <Folder className="h-3 w-3 text-moss" />
                  ) : (
                    <File className="h-3 w-3 text-ink-faint" />
                  )}
                  <span className="font-mono text-ink">{detail.name}</span>
                </div>
                <div>kind: {detail.kind}</div>
                {detail.kind === 'file' && <div>value: {detail.value}</div>}
                <div>children: {detail.children.length}</div>
                <div className="border-t border-line pt-1 text-[11px] min-[1700px]:text-[13px] text-ink-faint">
                  Click any folder or file to inspect it.
                </div>
              </div>
            ) : (
              <div className="mt-2 flex flex-1 items-center justify-center border border-dashed border-line text-[12px] min-[1700px]:text-[14px] text-ink-faint">
                Nothing selected.
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
