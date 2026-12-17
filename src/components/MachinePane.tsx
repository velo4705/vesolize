import { List, Monitor } from 'lucide-react';
import { useState } from 'react';
import type { AnyLanguageCartridge, ExecutionStep } from '../types/cartridge';
import { cn } from '../utils/cn';
import { ConsoleScreen } from './ConsoleScreen';
import { RunLogPanel } from './RunLogPanel';
import { StageErrorBoundary } from './StageErrorBoundary';

interface MachinePaneProps {
  cartridge: AnyLanguageCartridge;
  step: ExecutionStep<unknown>;
  steps: ExecutionStep<unknown>[];
  currentIndex: number;
  code: string;
  previousOutput: string;
  onSelectStep: (index: number) => void;
}

export function MachinePane({
  cartridge,
  step,
  steps,
  currentIndex,
  code,
  previousOutput,
  onSelectStep,
}: MachinePaneProps) {
  const Stage = cartridge.StageComponent;
  const [view, setView] = useState<'machine' | 'log'>('machine');
  const status = step.error
    ? 'error'
    : step.isHalted
      ? 'complete'
      : step.activeSpan
        ? 'running'
        : 'ready';

  return (
    <section className="flex min-h-[520px] min-w-0 flex-1 flex-col overflow-hidden bg-panel lg:min-h-0">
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
          {cartridge.dsaConceptTag}
        </span>

        <span
          className={cn(
            'ml-auto text-[10px]',
            step.error
              ? 'text-signal'
              : step.isHalted
                ? 'text-moss'
                : 'text-ink-faint',
          )}
        >
          state: {status}
        </span>
      </header>

      <div
        className={cn(
          'min-h-0 flex-1',
          view === 'machine'
            ? 'drafting-grid overflow-auto p-3 lg:p-4'
            : 'overflow-hidden bg-paper p-2.5',
        )}
      >
        {view === 'machine' ? (
          <StageErrorBoundary resetKey={`${cartridge.id}:${step.stepIndex}:${step.output.length}`}>
            <Stage state={step.machineState} output={step.output} />
          </StageErrorBoundary>
        ) : (
          <RunLogPanel
            steps={steps}
            currentIndex={currentIndex}
            code={code}
            cartridgeName={cartridge.name}
            onSelectStep={onSelectStep}
          />
        )}
      </div>

      <ConsoleScreen output={step.output} previousOutput={previousOutput} error={step.error} />
    </section>
  );
}
