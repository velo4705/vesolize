import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Gauge,
  Pause,
  Play,
  SkipBack,
} from 'lucide-react';
import type { CartridgeMetadata, ExecutionStep } from '../types/cartridge';
import { cn } from '../utils/cn';
import { findCheatCommand, StepExplainer } from './StepExplainer';

interface PlaybackDockProps {
  step: ExecutionStep<unknown>;
  previousStep?: ExecutionStep<unknown>;
  code: string;
  metadata: CartridgeMetadata;
  currentIndex: number;
  totalSteps: number;
  isPlaying: boolean;
  speed: number;
  onTogglePlay: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
  onScrub: (index: number) => void;
  canExtend?: boolean;
  onExtend?: () => void;
}

function rangeStyle(percent: number): CSSProperties {
  return { '--range-fill': `${percent}%` } as CSSProperties;
}

const NARRATION_TOKEN =
  /(\*\*[^*]+\*\*|"[^"]*"|'[^']*'|\b[A-Za-z]{1,2}\d+\b|\b(?:PC|SP|RA|ACC|IP|DP|CC)\b|-?\d+(?:\.\d+)?)/g;

function renderNarration(text: string) {
  return text.split(NARRATION_TOKEN).map((part, index) => {
    if (!part) return null;
    const explicit = part.startsWith('**') && part.endsWith('**');
    const value = explicit ? part.slice(2, -2) : part;
    const emphasized =
      explicit ||
      /^(".*"|'.*'|[A-Za-z]{1,2}\d+|PC|SP|RA|ACC|IP|DP|CC|-?\d+(?:\.\d+)?)$/.test(part);
    return emphasized ? (
      <strong key={index} className="font-semibold">
        {value}
      </strong>
    ) : (
      <span key={index}>{part}</span>
    );
  });
}

export function PlaybackDock({
  step,
  previousStep,
  code,
  metadata,
  currentIndex,
  totalSteps,
  isPlaying,
  speed,
  onTogglePlay,
  onStepBack,
  onStepForward,
  onReset,
  onSpeedChange,
  onScrub,
  canExtend,
  onExtend,
}: PlaybackDockProps) {
  const [explainOpen, setExplainOpen] = useState(false);
  // Predict mode: hide each step's narration behind a prediction prompt
  // (generated from the cheat sheet) until the learner reveals it.
  // Playback auto-pauses on unrevealed steps so prompts can't be skipped
  // by pressing play. Errors always show their narration immediately.
  const [predictMode, setPredictMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('vesolize-predict-mode') === '1';
    } catch {
      return false;
    }
  });
  const [revealedSteps, setRevealedSteps] = useState<ReadonlySet<number>>(
    () => new Set(),
  );
  const [explanations, setExplanations] = useState<Record<string, string>>({});

  const togglePredictMode = () => {
    setPredictMode((on) => {
      const next = !on;
      try {
        window.localStorage.setItem('vesolize-predict-mode', next ? '1' : '0');
      } catch {
        // Storage unavailable: the toggle still works for this session.
      }
      return next;
    });
  };

  const activeToken = step.activeSpan
    ? code.slice(step.activeSpan.from, step.activeSpan.to).trim()
    : '';
  const activeCommand = findCheatCommand(activeToken, metadata.cheatSheet);
  const predictHidden =
    predictMode && !step.error && !revealedSteps.has(currentIndex);
  const explanationKey = `${metadata.name}:${currentIndex}`;

  useEffect(() => {
    if (predictHidden && isPlaying) onTogglePlay();
  }, [predictHidden, isPlaying, onTogglePlay]);
  const lastIndex = Math.max(0, totalSteps - 1);
  const atStart = currentIndex <= 0;
  const atEnd = currentIndex >= lastIndex;
  const scrubPercent = lastIndex === 0 ? 0 : (currentIndex / lastIndex) * 100;
  const speedPercent = ((speed - 0.5) / (20 - 0.5)) * 100;
  const speedLabel = Number.isInteger(speed) ? `${speed}×` : `${speed.toFixed(1)}×`;

  const controlClass =
    'flex h-11 w-11 items-center justify-center rounded-[3px] border border-line bg-panel text-ink-soft transition-colors hover:bg-board hover:text-ink disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-panel disabled:hover:text-ink-soft';

  return (
    <section
      className="shrink-0 border-t border-line bg-panel px-3 py-2.5 max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-40 max-md:max-h-[45dvh] max-md:overflow-y-auto lg:px-4"
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
    >
      <div
        className={cn(
          'min-w-0 border-l-2 pl-3',
          step.error ? 'border-signal' : 'border-ink',
        )}
      >
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-ink-soft">Narrator</span>
          {step.error && <span className="text-[10px] text-signal">halted</span>}
          {!step.error && step.isHalted && (
            <span className="text-[10px] text-moss">complete</span>
          )}
          <button
            type="button"
            onClick={togglePredictMode}
            aria-pressed={predictMode}
            title="Predict mode: narration hides until you reveal it, and playback pauses on each new step"
            className={cn(
              'ml-auto border px-1.5 py-0.5 text-[9px] transition-colors',
              predictMode
                ? 'border-ink bg-board text-ink'
                : 'border-line bg-paper text-ink-soft hover:bg-board hover:text-ink',
            )}
          >
            Predict
          </button>
          <button
            type="button"
            onClick={() => setExplainOpen((open) => !open)}
            aria-expanded={explainOpen}
            className="flex items-center gap-1 border border-line bg-paper px-1.5 py-0.5 text-[9px] text-ink-soft hover:bg-board hover:text-ink"
          >
            Explain
            <ChevronDown
              className={cn('h-3 w-3 transition-transform', explainOpen && 'rotate-180')}
            />
          </button>
        </div>
        <p
          role="status"
          aria-live="polite"
          className={cn(
            'mt-0.5 min-h-10 text-[13px] leading-5',
            step.error ? 'text-signal' : 'text-ink',
          )}
        >
          {predictHidden ? (
            <>
              Predict: this step runs{' '}
              <code className="border border-blueprint bg-blueprint/5 px-1 font-mono text-[11px] text-blueprint">
                {activeToken || 'a machine tick'}
              </code>
              {activeCommand?.label ? ` (${activeCommand.label})` : ''}. What do you
              think will change in the machine?
            </>
          ) : (
            renderNarration(step.narration)
          )}
        </p>
        {predictHidden && (
          <button
            type="button"
            onClick={() =>
              setRevealedSteps((prev) => new Set(prev).add(currentIndex))
            }
            className="mt-1 border border-line bg-paper px-1.5 py-0.5 text-[9px] text-ink-soft hover:bg-board hover:text-ink"
          >
            Reveal narration
          </button>
        )}

        {explainOpen && (
          <>
            <StepExplainer
              step={step}
              previousStep={previousStep}
              code={code}
              metadata={metadata}
            />
            <div className="mt-2">
              <div className="text-[9px] text-ink-faint">Explain it back</div>
              <textarea
                value={explanations[explanationKey] ?? ''}
                onChange={(event) =>
                  setExplanations((prev) => ({
                    ...prev,
                    [explanationKey]: event.target.value,
                  }))
                }
                rows={3}
                aria-label="Explain this step in your own words"
                placeholder="In your own words: what changed on this step, and why?"
                className="mt-1 w-full border border-line bg-paper px-2 py-1.5 text-[12px] leading-5 text-ink"
              />
              <p className="mt-0.5 text-[9px] leading-4 text-ink-faint">
                Kept for this step during your session. Explain before you reveal the
                narration to test yourself.
              </p>
            </div>
          </>
        )}

        {canExtend && onExtend && (
          <div className="mt-2 flex flex-wrap items-center gap-2 border border-signal/40 bg-signal-soft/40 px-2 py-1.5 text-[10px] text-signal">
            <span>The trace stopped at the step cap.</span>
            <button
              type="button"
              onClick={onExtend}
              className="ml-auto border border-signal bg-panel px-1.5 py-0.5 text-[9px] text-signal hover:bg-signal hover:text-panel"
            >
              Continue (+5,000 steps)
            </button>
          </div>
        )}
      </div>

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
            className="flex h-11 w-11 items-center justify-center rounded-[3px] border border-signal bg-signal text-panel transition-colors hover:border-signal-dark hover:bg-signal-dark disabled:cursor-not-allowed disabled:opacity-30"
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

        <button
          type="button"
          onClick={() => {
            const values = [1, 2, 5, 10];
            onSpeedChange(values.find((value) => value > speed) ?? values[0]);
          }}
          aria-label="Cycle playback speed"
          className="min-h-11 min-w-11 border border-line bg-paper px-2 font-mono text-[10px] text-ink-soft sm:hidden"
        >
          {speedLabel}
        </button>

        <div className="hidden min-w-40 items-center gap-2 sm:flex">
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
