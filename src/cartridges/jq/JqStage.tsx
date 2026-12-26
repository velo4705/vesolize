import { cn } from '../../utils/cn';
import type { JqMachineState } from './interpreter';

type Tone = 'normal' | 'match' | 'dropped';

interface JqStageProps {
  state: JqMachineState;
  output: string;
}

function primitiveText(value: unknown): string {
  if (typeof value === 'string') return JSON.stringify(value);
  if (value === undefined) return 'undefined';
  return JSON.stringify(value);
}

function JsonTree({ value, tone = 'normal', depth = 0 }: { value: unknown; tone?: Tone; depth?: number }) {
  const toneClass =
    tone === 'match' ? 'text-moss' : tone === 'dropped' ? 'text-signal line-through' : 'text-ink-soft';

  if (value === null || typeof value !== 'object') {
    return <span className={cn('font-mono text-[11px] min-[1700px]:text-[13px]', toneClass)}>{primitiveText(value)}</span>;
  }

  if (depth > 8) {
    return <span className="font-mono text-[11px] min-[1700px]:text-[13px] text-ink-faint">…</span>;
  }

  if (Array.isArray(value)) {
    return (
      <div className="border-l border-line pl-2">
        <span className="font-mono text-[11px] min-[1700px]:text-[13px] text-ink-faint">[</span>
        {value.map((item, index) => (
          <div key={index} className="flex min-w-0 items-start gap-1">
            <span className="shrink-0 font-mono text-[10px] text-ink-faint">{index}:</span>
            <JsonTree value={item} tone={tone} depth={depth + 1} />
          </div>
        ))}
        <span className="font-mono text-[11px] min-[1700px]:text-[13px] text-ink-faint">]</span>
      </div>
    );
  }

  return (
    <div className="border-l border-line pl-2">
      <span className="font-mono text-[11px] min-[1700px]:text-[13px] text-ink-faint">{'{'}</span>
      {Object.entries(value as Record<string, unknown>).map(([key, item]) => (
        <div key={key} className="flex min-w-0 items-start gap-1">
          <span className="shrink-0 font-mono text-[10px] text-ink">{key}:</span>
          <JsonTree value={item} tone={tone} depth={depth + 1} />
        </div>
      ))}
      <span className="font-mono text-[11px] min-[1700px]:text-[13px] text-ink-faint">{'}'}</span>
    </div>
  );
}

function JsonPanel({
  title,
  values,
  tone,
  empty,
}: {
  title: string;
  values: unknown[];
  tone: Tone;
  empty: string;
}) {
  return (
    <section
      className={cn(
        'flex min-h-[120px] flex-col border bg-panel p-2.5',
        tone === 'match'
          ? 'border-moss/50'
          : tone === 'dropped'
            ? 'border-signal/50'
            : 'border-line',
      )}
    >
      <div className="flex items-center gap-2 border-b border-line pb-1">
        <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">{title}</span>
        <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">{values.length}</span>
      </div>
      <div className="mt-1.5 min-h-0 flex-1 space-y-1.5 overflow-auto">
        {values.length === 0 ? (
          <div className="flex h-full items-center justify-center text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            {empty}
          </div>
        ) : (
          values.map((value, index) => (
            <div key={index} className="border border-line bg-paper px-2 py-1.5">
              <JsonTree value={value} tone={tone} />
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export function JqStage({ state }: JqStageProps) {
  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction ? `Last stage: ${state.lastAction.label}` : 'jq pipeline idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
        {state.halted && (
          <span className="border border-moss/40 px-1.5 py-0.5 text-[11px] min-[1700px]:text-[13px] text-moss">
            complete
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1 border border-line bg-panel p-1.5">
        {state.stages.map((stage, index) => {
          const active = state.activeStage === stage.index;
          const done = stage.status === 'done';
          return (
            <div key={stage.index} className="flex items-center gap-1">
              <span
                className={cn(
                  'border px-1.5 py-0.5 font-mono text-[10px]',
                  active
                    ? 'border-signal bg-signal text-panel'
                    : done
                      ? 'border-moss/40 bg-moss/10 text-moss'
                      : 'border-line bg-paper text-ink-faint',
                )}
              >
                {stage.label}
              </span>
              <span className="text-[11px] min-[1700px]:text-[13px] text-ink-faint">
                {stage.inputCount} to {stage.outputCount}
              </span>
              {index < state.stages.length - 1 && (
                <span className="px-0.5 text-[12px] min-[1700px]:text-[14px] text-ink-faint">|</span>
              )}
            </div>
          );
        })}
      </div>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-2">
        <JsonPanel
          title="Into stage"
          values={state.stageInputs}
          tone="normal"
          empty="No value has entered a stage yet."
        />
        <JsonPanel
          title="Out of stage"
          values={state.stageOutputs}
          tone="match"
          empty="Run a stage to see its output."
        />
      </div>

      <div className="grid gap-2.5 md:grid-cols-2">
        <JsonPanel
          title="Filtered out"
          values={state.dropped}
          tone="dropped"
          empty="Nothing was filtered at this stage."
        />
        <section className="flex min-h-[72px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2 border-b border-line pb-1">
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Results</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">{state.results.length}</span>
          </div>
          <div className="mt-1.5 min-h-0 flex-1 overflow-auto">
            {state.results.length === 0 ? (
              <div className="flex h-full items-center justify-center text-[12px] min-[1700px]:text-[14px] text-ink-faint">
                No values survived the pipeline.
              </div>
            ) : (
              state.results.map((value, index) => (
                <div key={index} className="border-b border-line py-1 last:border-b-0">
                  <JsonTree value={value} tone="match" />
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
