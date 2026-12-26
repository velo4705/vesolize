import { GitBranch } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { SkiMachineState, SkiNodeView } from './interpreter';

interface SkiStageProps {
  state: SkiMachineState;
  output: string;
}

function Atom({ node }: { node: SkiNodeView }) {
  const tone =
    node.label === 'S'
      ? 'border-ochre bg-ochre/10 text-ochre'
      : node.label === 'K'
        ? 'border-signal bg-signal-soft text-signal'
        : node.label === 'I'
          ? 'border-moss bg-moss/10 text-moss'
          : 'border-line bg-paper text-ink-soft';
  return <span className={cn('border px-1.5 py-0.5 font-mono text-[11px] min-[1700px]:text-[13px]', tone)}>{node.label}</span>;
}

function TreeNode({
  node,
  redexId,
  hotIds,
}: {
  node: SkiNodeView;
  redexId: number | null;
  hotIds: Set<number>;
}) {
  if (node.kind === 'atom') return <Atom node={node} />;
  const active = redexId === node.id;
  return (
    <div
      className={cn(
        'flex min-w-0 flex-wrap items-center gap-1 border p-1',
        active ? 'border-signal bg-signal-soft' : 'border-line bg-paper/50',
        hotIds.has(node.id) && 'animate-cell-pop',
      )}
    >
      <TreeNode node={node.left as SkiNodeView} redexId={redexId} hotIds={hotIds} />
      <span className="font-mono text-[9px] text-ink-faint">@</span>
      <TreeNode node={node.right as SkiNodeView} redexId={redexId} hotIds={hotIds} />
      {active && <span className="ml-auto text-[8px] text-signal">redex</span>}
    </div>
  );
}

export function SkiStage({ state }: SkiStageProps) {
  const hotIds = new Set(state.hotIds);

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction?.detail ?? 'SKI reducer idle'}
        </span>
        <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">step {state.step}</span>
        {state.halted && (
          <span className="border border-moss px-1.5 py-0.5 text-[11px] min-[1700px]:text-[13px] text-moss">
            normal form
          </span>
        )}
      </div>

      <section className="flex min-h-[260px] flex-1 flex-col border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <GitBranch className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Application tree</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">leftmost outermost</span>
        </div>

        <div className="mt-2 min-h-0 flex-1 overflow-auto border border-line bg-paper p-3">
          <div className="flex min-w-max items-center justify-center">
            <TreeNode node={state.expression} redexId={state.redexId} hotIds={hotIds} />
          </div>
        </div>
      </section>

      <section className="min-h-[92px] border border-line bg-panel p-2.5">
        <div className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">Last reduction</div>
        {state.lastReduction ? (
          <div className="mt-1 space-y-0.5 text-[12px] min-[1700px]:text-[14px]">
            <div className="text-signal">{state.lastReduction.rule} rule</div>
            <div className="break-words text-ink-soft">from: {state.lastReduction.from}</div>
            <div className="break-words text-moss">to: {state.lastReduction.to}</div>
          </div>
        ) : (
          <p className="mt-1 text-[12px] min-[1700px]:text-[14px] text-ink-faint">No reduction has run yet.</p>
        )}
      </section>
    </div>
  );
}
