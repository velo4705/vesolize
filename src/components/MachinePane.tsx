import { List, Monitor } from 'lucide-react';
import { Suspense, useState } from 'react';
import type { ReactNode } from 'react';
import type {
  CartridgeMetadata,
  ExecutionStep,
} from '../types/cartridge';
import { cn } from '../utils/cn';
import { ConsoleScreen } from './ConsoleScreen';
import { RunLogPanel } from './RunLogPanel';
import { StageErrorBoundary } from './StageErrorBoundary';
import { StageSkeleton } from './StageSkeleton';

interface StageProps {
  state: unknown;
  output: string;
}

interface MachinePaneProps {
  metadata: CartridgeMetadata;
  displayName: string;
  stageRenderer?: (props: StageProps) => ReactNode;
  stageReady: boolean;
  step: ExecutionStep<unknown>;
  steps: ExecutionStep<unknown>[];
  currentIndex: number;
  code: string;
  previousOutput: string;
  onSelectStep: (index: number) => void;
}

export function MachinePane({
  metadata,
  displayName,
  stageRenderer,
  stageReady,
  step,
  steps,
  currentIndex,
  code,
  previousOutput,
  onSelectStep,
}: MachinePaneProps) {
  const [view, setView] = useState<'machine' | 'log'>('machine');
  const [compact, setCompact] = useState(false);
  const status = step.error
    ? 'error'
    : step.isHalted
      ? 'complete'
      : step.activeSpan
        ? 'running'
        : 'ready';

  return (
    <section
      role="region"
      aria-label="Machine pane"
      className="flex min-h-[520px] min-w-0 flex-1 flex-col overflow-hidden bg-panel lg:min-h-0"
    >
      <header className="flex shrink-0 flex-wrap items-center gap-2 border-b border-line px-3 py-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setView('machine')}
            aria-pressed={view === 'machine'}
            className={cn(
              'flex items-center gap-1 border px-1.5 py-1 text-[10px] transition-colors',
              view === 'machine'
                ? 'border-ink bg-board text-ink'
                : 'border-line bg-panel text-ink-soft hover:bg-board hover:text-ink',
            )}
          >
            <Monitor className="h-3 w-3" />
            Machine
          </button>
          <button
            type="button"
            onClick={() => setView('log')}
            aria-pressed={view === 'log'}
            className={cn(
              'flex items-center gap-1 border px-1.5 py-1 text-[10px] transition-colors',
              view === 'log'
                ? 'border-ink bg-board text-ink'
                : 'border-line bg-panel text-ink-soft hover:bg-board hover:text-ink',
            )}
          >
            <List className="h-3 w-3" />
            Run log
          </button>
        </div>

        <span className="hidden border-l border-line pl-2 font-mono text-[10px] text-ink-soft sm:inline">
          {metadata.dsaConceptTag}
        </span>

        <button
          type="button"
          onClick={() => setCompact((value) => !value)}
          aria-pressed={compact}
          aria-label={compact ? 'Show full stage details' : 'Show compact stage details'}
          title={compact ? 'Show full stage details' : 'Show compact stage details'}
          className="ml-auto border border-line bg-panel px-1.5 py-1 text-[9px] text-ink-soft hover:bg-board hover:text-ink"
        >
          {compact ? 'Full details' : 'Compact'}
        </button>
        <span
          className={cn(
            'text-[10px]',
            step.error ? 'text-signal' : step.isHalted ? 'text-moss' : 'text-ink-faint',
          )}
        >
          state: {status}
        </span>
      </header>

      <div
        role="region"
        aria-label="Visual machine stage"
        className={cn(
          'min-h-0 flex-1',
          compact && view === 'machine' && 'stage-compact',
          view === 'machine'
            ? 'drafting-grid overflow-auto p-3 lg:p-4'
            : 'overflow-hidden bg-paper p-2.5',
        )}
      >
        {view === 'machine' ? (
          <Suspense fallback={<StageSkeleton />}>
            {stageReady && stageRenderer ? (
              <StageErrorBoundary resetKey={`${metadata.id}:${step.stepIndex}:${step.output.length}`}>
                {stageRenderer({ state: step.machineState, output: step.output })}
              </StageErrorBoundary>
            ) : (
              <StageSkeleton />
            )}
          </Suspense>
        ) : (
          <RunLogPanel
            steps={steps}
            currentIndex={currentIndex}
            code={code}
            cartridgeName={displayName}
            onSelectStep={onSelectStep}
          />
        )}
      </div>

      <ConsoleScreen output={step.output} previousOutput={previousOutput} error={step.error} />
    </section>
  );
}
