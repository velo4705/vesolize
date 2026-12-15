import { Monitor } from 'lucide-react';
import type { AnyLanguageCartridge, ExecutionStep } from '../types/cartridge';
import { cn } from '../utils/cn';
import { ConsoleScreen } from './ConsoleScreen';
import { StageErrorBoundary } from './StageErrorBoundary';

interface MachinePaneProps {
  cartridge: AnyLanguageCartridge;
  step: ExecutionStep<unknown>;
  previousOutput: string;
}

export function MachinePane({ cartridge, step, previousOutput }: MachinePaneProps) {
  const Stage = cartridge.StageComponent;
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
        <Monitor className="h-3.5 w-3.5 text-ink-soft" />
        <span className="text-[13px] font-medium text-ink">Machine</span>
        <span className="border-l border-line pl-2 font-mono text-[10px] text-ink-soft">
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

      <div className="drafting-grid min-h-0 flex-1 overflow-auto p-3 lg:p-4">
        <StageErrorBoundary resetKey={`${cartridge.id}:${step.stepIndex}:${step.output.length}`}>
          <Stage state={step.machineState} output={step.output} />
        </StageErrorBoundary>
      </div>

      <ConsoleScreen output={step.output} previousOutput={previousOutput} error={step.error} />
    </section>
  );
}
