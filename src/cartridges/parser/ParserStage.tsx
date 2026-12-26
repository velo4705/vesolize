import { ArrowRight, Braces } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { AstView, ParserMachineState } from './interpreter';

interface ParserStageProps {
  state: ParserMachineState;
  output: string;
}

function AstTree({ node }: { node: AstView }) {
  if (node.kind === 'number' || node.kind === 'ident') {
    return (
      <span
        className={cn(
          'border px-1.5 py-0.5 font-mono text-[11px] min-[1700px]:text-[13px]',
          node.kind === 'number'
            ? 'border-blueprint bg-blueprint/5 text-blueprint'
            : 'border-line bg-paper text-ink',
        )}
      >
        {node.label}
      </span>
    );
  }

  if (node.kind === 'unary') {
    return (
      <div className="flex items-center gap-1 border border-ochre bg-ochre/5 p-1">
        <span className="font-mono text-[10px] text-ochre">{node.op}</span>
        <AstTree node={node.left as AstView} />
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1 border border-line bg-paper/60 p-1">
      <AstTree node={node.left as AstView} />
      <span className="border border-signal px-1 font-mono text-[9px] text-signal">
        {node.op}
      </span>
      <AstTree node={node.right as AstView} />
    </div>
  );
}

export function ParserStage({ state }: ParserStageProps) {
  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="text-[12px] min-[1700px]:text-[14px] text-ink-soft">
          phase: {state.phase}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.label}: {state.lastAction.detail}
          </p>
        )}
        <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">
          scan {state.scanIndex} / {state.source.length}
        </span>
      </div>

      <section className="border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Token ribbon</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            {state.tokens.length} tokens
          </span>
        </div>

        <div className="mt-1.5 flex flex-wrap gap-1">
          {state.tokens.length === 0 ? (
            <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">No tokens yet.</span>
          ) : (
            state.tokens.map((token) => (
              <span
                key={token.index}
                className={cn(
                  'flex items-center gap-1 border px-1.5 py-0.5',
                  state.activeToken === token.index
                    ? 'border-signal bg-signal text-panel'
                    : 'border-line bg-paper text-ink-soft',
                )}
                title={`${token.from} to ${token.to}`}
              >
                <span
                  className={cn(
                    'text-[8px]',
                    state.activeToken === token.index ? 'text-panel' : 'text-ink-faint',
                  )}
                >
                  {token.kind}
                </span>
                <span className="font-mono text-[10px]">{token.text}</span>
              </span>
            ))
          )}
        </div>
      </section>

      <div className="grid gap-2.5 sm:grid-cols-2">
        <section className="min-h-[100px] border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Operand stack</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
              {state.operandStack.length}
            </span>
          </div>
          <div className="mt-1.5 flex min-h-[62px] flex-wrap content-start gap-1 overflow-auto">
            {state.operandStack.length === 0 ? (
              <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">empty</span>
            ) : (
              state.operandStack.map((node) => <AstTree key={node.id} node={node} />)
            )}
          </div>
        </section>

        <section className="min-h-[100px] border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Operator stack</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
              {state.operatorStack.length}
            </span>
          </div>
          <div className="mt-1.5 flex min-h-[62px] flex-wrap content-start items-start gap-1 overflow-auto">
            {state.operatorStack.length === 0 ? (
              <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">empty</span>
            ) : (
              state.operatorStack.map((operator, index) => (
                <span
                  key={`${operator}-${index}`}
                  className="border border-ochre bg-ochre/5 px-1.5 py-0.5 font-mono text-[11px] min-[1700px]:text-[13px] text-ochre"
                >
                  {operator}
                </span>
              ))
            )}
          </div>
          <div className="mt-1 border-t border-line pt-1 text-[11px] min-[1700px]:text-[13px] text-ink-faint">
            binding power: || 1, &amp;&amp; 2, comparisons 3, + - 4, * / 5, ^ 6, unary 7
          </div>
        </section>
      </div>

      <section className="flex min-h-[200px] flex-1 flex-col border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <Braces className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">AST tree</span>
          <span className="ml-auto flex items-center gap-1 text-[11px] min-[1700px]:text-[13px] text-ink-faint">
            bottom-up <ArrowRight className="h-3 w-3" /> one root
          </span>
        </div>

        <div className="mt-2 flex min-h-0 flex-1 items-center justify-center overflow-auto border border-line bg-paper p-3">
          {state.ast ? (
            <AstTree node={state.ast} />
          ) : (
            <span className="text-[13px] min-[1700px]:text-[15px] text-ink-faint">
              The tree appears when the expression reduces to one root.
            </span>
          )}
        </div>
      </section>
    </div>
  );
}
