import type { CSSProperties } from 'react';
import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Gauge,
  Pause,
  Play,
  SkipBack,
  X,
} from 'lucide-react';
import type { ExecutionStep } from '../types/cartridge';
import type { StepCheckResult, TraceCheckResult } from '../utils/stepCheck';
import { cn } from '../utils/cn';

interface PlaybackDockProps {
  step: ExecutionStep<unknown>;
  currentIndex: number;
  totalSteps: number;
  isPlaying: boolean;
  speed: number;
  liveCheck: StepCheckResult;
  traceCheck: TraceCheckResult;
  onTogglePlay: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
  onScrub: (index: number) => void;
}

function rangeStyle(percent: number): CSSProperties {
  return { '--range-fill': `${percent}%` } as CSSProperties;
}

export function PlaybackDock({
  step,
  currentIndex,
  totalSteps,
  isPlaying,
  speed,
  liveCheck,
  traceCheck,
  onTogglePlay,
  onStepBack,
  onStepForward,
  onReset,
  onSpeedChange,
  onScrub,
}: PlaybackDockProps) {
  const [checkOpen, setCheckOpen] = useState(false);
  const lastIndex = Math.max(0, totalSteps - 1);
  const atStart = currentIndex <= 0;
  const atEnd = currentIndex >= lastIndex;
  const scrubPercent = lastIndex === 0 ? 0 : (currentIndex / lastIndex) * 100;
  const speedPercent = ((speed - 0.5) / (20 - 0.5)) * 100;
  const speedLabel = Number.isInteger(speed) ? `${speed}×` : `${speed.toFixed(1)}×`;

  const controlClass =
    'flex h-8 w-8 items-center justify-center rounded-[3px] border border-line bg-panel text-ink-soft transition-colors hover:bg-board hover:text-ink disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-panel disabled:hover:text-ink-soft';

  return (
    <section className="shrink-0 border-t border-line bg-panel px-3 py-2.5 lg:px-4">
      <div className="flex items-start gap-3">
        <div
          className={cn(
            'min-w-0 flex-1 border-l-2 pl-3',
            step.error ? 'border-signal' : 'border-ink',
          )}
        >
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-ink-soft">Narrator</span>
            {step.error && <span className="text-[10px] text-signal">halted</span>}
            {!step.error && step.isHalted && (
              <span className="text-[10px] text-moss">complete</span>
            )}
          </div>
          <p
            aria-live="polite"
            className={cn(
              'mt-0.5 min-h-10 text-[13px] leading-5',
              step.error ? 'text-signal' : 'text-ink',
            )}
          >
            {step.narration}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCheckOpen((open) => !open)}
          aria-pressed={checkOpen}
          className={cn(
            'flex shrink-0 items-center gap-1.5 rounded-[3px] border px-2 py-1.5 text-[10px] transition-colors',
            checkOpen
              ? 'border-ink bg-board text-ink'
              : 'border-line bg-panel text-ink-soft hover:bg-board hover:text-ink',
          )}
        >
          {liveCheck.ok ? (
            <CheckCircle2 className="h-3 w-3 text-moss" />
          ) : (
            <X className="h-3 w-3 text-signal" />
          )}
          Live step check
          <span className="font-mono text-ink-faint">
            {liveCheck.passed}/{liveCheck.total}
          </span>
        </button>
      </div>

      {checkOpen && (
        <div className="mt-2 border-t border-line pt-2">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span className="text-[10px] text-ink-soft">
              live at step {currentIndex}
            </span>
            {liveCheck.items.map((item) => (
              <span
                key={item.id}
                className={cn(
                  'inline-flex items-center gap-1 text-[10px]',
                  item.ok ? 'text-moss' : 'text-signal',
                )}
              >
                {item.ok ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                <span className="font-medium">{item.label}</span>
                <span className="text-ink-faint">({item.detail})</span>
              </span>
            ))}
            <span
              className={cn(
                'ml-auto text-[10px] tabular-nums',
                traceCheck.ok ? 'text-moss' : 'text-signal',
              )}
            >
              trace {traceCheck.valid}/{traceCheck.total} steps pass
            </span>
          </div>
        </div>
      )}

      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2.5 border-t border-line pt-2.5">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onReset}
            disabled={atStart}
            title="Reset to the first step (Home)"
            aria-label="Reset to the first step"
            aria-keyshortcuts="Home"
            className={controlClass}
          >
            <SkipBack className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onStepBack}
            disabled={atStart}
            title="Step back (Left arrow)"
            aria-label="Step back"
            aria-keyshortcuts="ArrowLeft"
            className={controlClass}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onTogglePlay}
            disabled={totalSteps <= 1}
            title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            aria-keyshortcuts="Space"
            className="flex h-9 w-9 items-center justify-center rounded-[3px] border border-signal bg-signal text-panel transition-colors hover:border-signal-dark hover:bg-signal-dark disabled:cursor-not-allowed disabled:opacity-30"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onStepForward}
            disabled={atEnd}
            title="Step forward (Right arrow)"
            aria-label="Step forward"
            aria-keyshortcuts="ArrowRight"
            className={controlClass}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="flex min-w-40 items-center gap-2">
          <Gauge className="h-3 w-3 shrink-0 text-ink-faint" />
          <span className="w-9 shrink-0 font-mono text-[10px] text-ink-soft">{speedLabel}</span>
          <input
            type="range"
            min={0.5}
            max={20}
            step={0.5}
            value={speed}
            onChange={(event) => onSpeedChange(Number(event.target.value))}
            aria-label="Playback speed"
            className="deck-range w-24"
            style={rangeStyle(speedPercent)}
          />
        </div>

        <div className="flex min-w-40 flex-1 items-center gap-2">
          <input
            type="range"
            min={0}
            max={lastIndex}
            step={1}
            value={currentIndex}
            onChange={(event) => onScrub(Number(event.target.value))}
            disabled={lastIndex === 0}
            aria-label="Step scrubber"
            className="deck-range min-w-0 flex-1"
            style={rangeStyle(scrubPercent)}
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="border border-line px-2 py-1 text-[10px] tabular-nums text-ink-soft">
            Step {currentIndex} / {lastIndex}
          </span>
          <span className="w-14 text-[10px] text-ink-faint">
            {isPlaying ? 'playing' : 'paused'}
          </span>
        </div>
      </div>
    </section>
  );
}
