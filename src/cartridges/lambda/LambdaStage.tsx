import { Braces } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { LamExpr, LambdaMachineState } from './interpreter';

interface LambdaStageProps {
  state: LambdaMachineState;
  output: string;
}

function TreeExpr({ expr, redexId }: { expr: LamExpr; redexId: number | null }) {
  const active = expr.id === redexId;

  if (expr.kind === 'var') {
    return (
      <span
        className={cn(
          'border px-1.5 py-0.5 font-mono text-[11px] min-[1700px]:text-[13px]',
          active ? 'border-ochre bg-ochre/10 text-ochre' : 'border-line bg-paper text-ink',
        )}
      >
        {expr.name}
      </span>
    );
  }

  if (expr.kind === 'lambda') {
    return (
      <div
        className={cn(
          'flex min-w-0 items-start gap-1 border p-1',
          active ? 'border-ochre bg-ochre/10' : 'border-line bg-paper/60',
        )}
      >
        <span className="shrink-0 font-mono text-[11px] min-[1700px]:text-[13px] text-signal">λ{expr.param}.</span>
        <TreeExpr expr={expr.body} redexId={redexId} />
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex min-w-0 flex-wrap items-start gap-1 border p-1',
        active ? 'border-ochre bg-ochre/10' : 'border-line bg-paper/60',
      )}
    >
      <TreeExpr expr={expr.fn} redexId={redexId} />
      <span className="px-0.5 font-mono text-[11px] min-[1700px]:text-[13px] text-ink-faint">@</span>
      <TreeExpr expr={expr.arg} redexId={redexId} />
      {active && <span className="ml-auto text-[8px] text-ochre">redex</span>}
    </div>
  );
}

export function LambdaStage({ state }: LambdaStageProps) {
  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction ? `Last step: ${state.lastAction.label}` : 'Reducer idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
        <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">step {state.step}</span>
      </div>

      <section className="flex min-h-[240px] flex-1 flex-col border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <Braces className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Expression tree</span>
          <span
            className={cn(
              'ml-auto border px-1.5 py-0.5 text-[11px] min-[1700px]:text-[13px]',
              state.normalForm
                ? 'border-moss text-moss'
                : 'border-ochre text-ochre',
            )}
          >
            {state.normalForm ? 'beta-normal form' : 'redex waiting'}
          </span>
        </div>

        <div className="mt-2 flex min-h-0 flex-1 items-center justify-center overflow-auto border border-line bg-paper p-3">
          <TreeExpr expr={state.expression} redexId={state.redexId} />
        </div>
      </section>

      <section className="min-h-[110px] border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Substitution</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">normal order, leftmost outermost</span>
        </div>

        {state.lastReduction ? (
          <div className="mt-1.5 space-y-1 font-mono text-[10px] leading-5">
            <div className="text-ink-soft">
              redex: <span className="text-ochre">{state.lastReduction.redex}</span>
            </div>
            <div className="text-ink">
              [{state.lastReduction.parameter} := {state.lastReduction.argument}]
            </div>
            <div className="break-words text-ink-faint">
              before: {state.lastReduction.from}
            </div>
            <div className="break-words text-moss">after: {state.lastReduction.to}</div>
            {state.lastReduction.alphaRenames.length > 0 && (
              <div className="text-signal">
                alpha:{' '}
                {state.lastReduction.alphaRenames
                  .map((rename) => `${rename.from} to ${rename.to}`)
                  .join(', ')}
              </div>
            )}
          </div>
        ) : (
          <p className="mt-1.5 text-[13px] min-[1700px]:text-[15px] text-ink-faint">
            No reduction has run yet. A redex is an application whose function is a lambda.
          </p>
        )}
      </section>
    </div>
  );
}
