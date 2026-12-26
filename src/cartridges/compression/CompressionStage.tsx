import { Binary, GitBranch } from 'lucide-react';
import { cn } from '../../utils/cn';
import type {
  CompressionMachineState,
  CompressionNodeView,
} from './interpreter';
import { displayCompressionChar } from './interpreter';

interface CompressionStageProps {
  state: CompressionMachineState;
  output: string;
}

function NodeCard({
  node,
  activePath,
}: {
  node: CompressionNodeView;
  activePath: Set<string>;
}) {
  const active = activePath.has(node.id);
  return (
    <div
      className={cn(
        'flex min-w-16 flex-col items-center border px-1.5 py-1',
        active
          ? 'border-moss bg-moss/10 text-moss'
          : 'border-line bg-paper text-ink-soft',
      )}
    >
      <span className="text-[13px] min-[1700px]:text-[15px] font-semibold">{node.label}</span>
      <span className="text-[8px] text-ink-faint">{node.weight}</span>
    </div>
  );
}

function TreeNode({
  node,
  activePath,
}: {
  node: CompressionNodeView;
  activePath: Set<string>;
}) {
  if (!node.left && !node.right) return <NodeCard node={node} activePath={activePath} />;

  return (
    <div className="flex flex-col items-center">
      <NodeCard node={node} activePath={activePath} />
      <div className="flex items-start gap-3">
        {[
          { edge: '0', child: node.left },
          { edge: '1', child: node.right },
        ].map(({ edge, child }) =>
          child ? (
            <div key={edge} className="flex flex-col items-center">
              <div className="flex items-center gap-1">
                <span className="text-[8px] text-ink-faint">{edge}</span>
                <span
                  className={cn(
                    'h-3 w-px',
                    activePath.has(child.id) ? 'bg-moss' : 'bg-line',
                  )}
                />
              </div>
              <TreeNode node={child} activePath={activePath} />
            </div>
          ) : null,
        )}
      </div>
    </div>
  );
}

export function CompressionStage({ state }: CompressionStageProps) {
  const activePath = new Set(state.activePath);
  const mergePair = new Set(state.mergePair ?? []);
  const splitGroup = new Set(state.splitGroup);

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.algorithm === 'huffman' ? 'Huffman' : 'Shannon-Fano'}, {state.phase}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
      </div>

      <section className="border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Priority queue / frequency strip</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">{state.queue.length} entries</span>
        </div>
        <div className="mt-1.5 flex max-h-24 flex-wrap gap-1 overflow-y-auto">
          {state.queue.length === 0 ? (
            <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">Nothing counted yet.</span>
          ) : (
            state.queue.map((item) => {
              const merging = mergePair.has(item.id);
              const splitting = item.char ? splitGroup.has(item.char) : false;
              const scanning = item.char && state.activeChar?.char === item.char;
              return (
                <span
                  key={item.id}
                  className={cn(
                    'flex items-center gap-1 border px-1.5 py-0.5 text-[12px] min-[1700px]:text-[14px]',
                    merging
                      ? 'border-signal bg-signal text-panel'
                      : splitting
                        ? 'border-ochre bg-ochre/15 text-ochre'
                        : scanning
                          ? 'border-blueprint bg-blueprint/5 text-blueprint'
                          : 'border-line bg-paper text-ink-soft',
                  )}
                >
                  <span className="font-mono">{item.label}</span>
                  <span className="text-ink-faint">:</span>
                  <span>{item.weight}</span>
                </span>
              );
            })
          )}
        </div>
      </section>

      <section className="flex min-h-[240px] flex-1 flex-col border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <GitBranch className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Binary code tree</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            {state.tree ? 'rooted' : `${state.forest.length} roots`}
          </span>
        </div>

        <div className="mt-2 min-h-0 flex-1 overflow-auto border border-line bg-paper p-3">
          {state.tree ? (
            <div className="flex min-w-max justify-center">
              <TreeNode node={state.tree} activePath={activePath} />
            </div>
          ) : state.forest.length > 0 ? (
            <div className="flex min-w-max items-start gap-6">
              {state.forest.map((root) => (
                <div key={root.id} className="flex flex-col items-center gap-1">
                  <span className="text-[8px] text-ink-faint">root</span>
                  <TreeNode node={root} activePath={activePath} />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-full min-h-[100px] items-center justify-center text-[13px] min-[1700px]:text-[15px] text-ink-faint">
              The tree appears after characters are counted.
            </div>
          )}
        </div>
      </section>

      <section className="border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <Binary className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Codebook &amp; bitstream</span>
          <span
            className={cn(
              'ml-auto border px-1.5 py-0.5 text-[11px] min-[1700px]:text-[13px]',
              state.compressedBits > 0 && state.savedPercent > 0
                ? 'border-moss text-moss'
                : 'border-line text-ink-faint',
            )}
          >
            {state.asciiBits} bits ASCII → {state.compressedBits} bits compressed (
            {state.savedPercent.toFixed(1)}% saved)
          </span>
        </div>

        <div className="mt-1.5 flex max-h-20 flex-wrap gap-1 overflow-y-auto">
          {state.codebook.length === 0 ? (
            <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">No codes assigned yet.</span>
          ) : (
            state.codebook.map((entry) => (
              <span
                key={entry.char}
                className={cn(
                  'flex items-center gap-1 border px-1.5 py-0.5 text-[12px] min-[1700px]:text-[14px]',
                  state.activeChar?.char === entry.char
                    ? 'border-moss bg-moss/10 text-moss'
                    : 'border-line bg-paper text-ink-soft',
                )}
              >
                <span>{displayCompressionChar(entry.char)}</span>
                <span className="text-ink-faint">→</span>
                <span className="font-mono">{entry.bits}</span>
              </span>
            ))
          )}
        </div>

        <div className="mt-2 border-t border-line pt-1.5">
          <div className="text-[11px] min-[1700px]:text-[13px] text-ink-faint">Encoded ribbon</div>
          <pre className="mt-0.5 max-h-24 overflow-y-auto whitespace-pre-wrap break-all font-mono text-[10px] leading-4 text-ink">
            {state.encoded || 'waiting for codes'}
          </pre>
        </div>
      </section>
    </div>
  );
}
