import { GitBranch } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import type { MerkleMachineState, MerkleNodeView } from './interpreter';

interface MerkleStageProps {
  state: MerkleMachineState;
  output: string;
}

function findHash(node: MerkleNodeView | null, id: string): string | null {
  if (!node) return null;
  if (node.id === id) return node.hash;
  return findHash(node.left ?? null, id) ?? findHash(node.right ?? null, id);
}

export function MerkleStage({ state }: MerkleStageProps) {
  const changed = new Set(state.changed);
  const proof = new Set(state.proof);

  const renderNode = (node: MerkleNodeView): ReactNode => {
    const isChanged = changed.has(node.id);
    const isProof = proof.has(node.id);
    const isRoot = state.tree?.id === node.id;
    const isTampered = state.tamperedIndex !== null && node.id === `L${state.tamperedIndex}`;
    return (
      <div key={node.id} className="flex flex-col items-center">
        <div
          className={cn(
            'flex w-[100px] flex-col items-center border px-1 py-1',
            isChanged || isTampered
              ? 'animate-cell-pop border-signal bg-signal-soft text-signal'
              : isProof
                ? 'border-moss bg-moss/10 text-moss'
                : isRoot
                  ? 'border-ink bg-panel text-ink'
                  : 'border-line bg-paper text-ink-soft',
          )}
        >
          <span className="flex w-full items-center justify-between gap-1 text-[7px] text-ink-faint">
            <span>{node.id}</span>
            {isRoot && <span className="text-ink">root</span>}
          </span>
          {node.data !== undefined && (
            <span className="max-w-full truncate text-[11px] min-[1700px]:text-[13px] text-ink" title={node.data}>
              {node.data}
            </span>
          )}
          <span className="font-mono text-[9px]">{node.hash}</span>
        </div>

        {(node.left || node.right) && (
          <div className="flex items-start gap-2">
            {[node.left, node.right].map((child, index) =>
              child ? (
                <div key={index} className="flex flex-col items-center">
                  <div className="h-3 w-px bg-line" />
                  {renderNode(child)}
                </div>
              ) : null,
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction?.detail ?? 'Merkle tree idle'}
        </span>
        <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
          root {state.root ?? '-'}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
        {[
          ['leaves', `${state.leaves.length}`],
          ['changed', `${state.changed.length}`],
          ['proof nodes', `${state.proof.length}`],
          ['proof', state.proofValid === null ? 'pending' : state.proofValid ? 'valid' : 'invalid'],
        ].map(([label, value]) => (
          <div key={label} className="bg-panel px-2.5 py-2">
            <div className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">{label}</div>
            <div className="mt-0.5 truncate font-mono text-[12px] min-[1700px]:text-[14px] text-ink">{value}</div>
          </div>
        ))}
      </div>

      <section className="flex min-h-[260px] flex-1 flex-col border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <GitBranch className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Binary hash tree</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            {state.tree ? 'hashes bubble upward' : 'empty'}
          </span>
        </div>

        <div className="mt-2 min-h-0 flex-1 overflow-auto border border-line bg-paper p-3">
          {state.tree ? (
            <div className="flex min-w-max justify-center">{renderNode(state.tree)}</div>
          ) : (
            <div className="flex h-full min-h-[120px] items-center justify-center text-[13px] min-[1700px]:text-[15px] text-ink-faint">
              Run DATA to grow the tree.
            </div>
          )}
        </div>
      </section>

      <section className="border border-line bg-panel p-2.5">
        <div className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">Inclusion proof</div>
        {state.proofValid === null ? (
          <p className="mt-1 text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            Run PROOF &lt;index&gt; to collect sibling hashes.
          </p>
        ) : (
          <div className="mt-1 flex flex-wrap items-center gap-1">
            <span
              className={cn(
                'border px-1.5 py-0.5 text-[11px] min-[1700px]:text-[13px]',
                state.proofValid ? 'border-moss text-moss' : 'border-signal text-signal',
              )}
            >
              {state.proofValid ? 'valid against root' : 'invalid proof'}
            </span>
            {state.proof.length === 0 ? (
              <span className="text-[11px] min-[1700px]:text-[13px] text-ink-faint">single leaf, no siblings</span>
            ) : (
              state.proof.map((id) => (
                <span
                  key={id}
                  className="border border-moss bg-moss/10 px-1.5 py-0.5 font-mono text-[9px] text-moss"
                >
                  {findHash(state.tree, id) ?? id}
                </span>
              ))
            )}
          </div>
        )}
      </section>
    </div>
  );
}
