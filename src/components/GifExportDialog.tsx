import { Download, Film, Gauge, Pause, Play, X } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useFocusTrap } from '../hooks/useFocusTrap';
import type { ExecutionStep } from '../types/cartridge';
import { cn } from '../utils/cn';
import { exportAnimatedGif, frameDelayForSpeed } from '../utils/exportGif';
import {
  exportVideo,
  renderStepToCanvas,
  type MediaLayout,
  type MediaTheme,
} from '../utils/exportMedia';

interface GifExportDialogProps {
  open: boolean;
  onClose: () => void;
  steps: ExecutionStep<unknown>[];
  code: string;
  languageName: string;
  variantName: string | null;
  theme: MediaTheme;
  /** Playback speed used as the media-speed default when none is saved. */
  speed: number;
}

const MEDIA_SPEED_STORAGE_KEY = 'vesolize-media-speed';

function rangeStyle(percent: number): CSSProperties {
  return { '--range-fill': `${percent}%` } as CSSProperties;
}

function initialMediaSpeed(fallback: number): number {
  try {
    const stored = Number(window.localStorage.getItem(MEDIA_SPEED_STORAGE_KEY));
    return stored >= 0.5 && stored <= 20 ? stored : fallback;
  } catch {
    return fallback;
  }
}

export function GifExportDialog({
  open,
  onClose,
  steps,
  code,
  languageName,
  variantName,
  theme,
  speed,
}: GifExportDialogProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const previewIndexRef = useRef(0);
  useFocusTrap(open, panelRef, closeRef);
  const [format, setFormat] = useState<'gif' | 'video'>('gif');
  const [layout, setLayout] = useState<MediaLayout>('landscape');
  // Independent of the control-panel playback speed: this slider alone
  // drives the preview and the exported GIF/video timing.
  const [mediaSpeed, setMediaSpeed] = useState(() => initialMediaSpeed(speed));
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [extension, setExtension] = useState('gif');
  const [error, setError] = useState<string | null>(null);
  const [previewPlaying, setPreviewPlaying] = useState(true);
  const [previewIndex, setPreviewIndex] = useState(0);

  const frameDelayMs = frameDelayForSpeed(mediaSpeed);
  const mediaSpeedLabel = Number.isInteger(mediaSpeed)
    ? `${mediaSpeed}×`
    : `${mediaSpeed.toFixed(1)}×`;
  const mediaSpeedPercent = ((mediaSpeed - 0.5) / (20 - 0.5)) * 100;

  const handleMediaSpeedChange = (value: number) => {
    setMediaSpeed(value);
    try {
      window.localStorage.setItem(MEDIA_SPEED_STORAGE_KEY, String(value));
    } catch {
      // Storage unavailable (private mode etc.) — slider still works.
    }
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !generating) onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, generating, onClose]);

  useEffect(() => {
    return () => {
      if (mediaUrl) URL.revokeObjectURL(mediaUrl);
    };
  }, [mediaUrl]);

  // Restart the preview from the first step each time the dialog opens,
  // honoring the OS reduced-motion preference by starting paused.
  useEffect(() => {
    if (!open) return;
    previewIndexRef.current = 0;
    setPreviewIndex(0);
    setPreviewPlaying(
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    );
  }, [open]);

  // Live preview: loop the rendered steps at the export speed so the
  // preview animates exactly like the generated GIF/video will.
  useEffect(() => {
    if (!open || steps.length === 0) return;
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;

    const drawCurrent = () => {
      const index = previewIndexRef.current % steps.length;
      renderStepToCanvas(canvas, ctx, steps[index], {
        code,
        languageName,
        variantName,
        theme,
        layout,
        stepIndex: index,
        totalSteps: steps.length,
        flatBackdrop: true,
      });
    };

    drawCurrent();
    if (!previewPlaying || steps.length <= 1) return;

    const timer = window.setInterval(() => {
      previewIndexRef.current = (previewIndexRef.current + 1) % steps.length;
      setPreviewIndex(previewIndexRef.current);
      drawCurrent();
    }, frameDelayMs);
    return () => window.clearInterval(timer);
  }, [
    open,
    previewPlaying,
    steps,
    code,
    languageName,
    variantName,
    theme,
    layout,
    frameDelayMs,
  ]);

  if (!open) return null;

  const slug = languageName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const frameLimit = format === 'gif' ? 240 : 300;
  const previewWidth = layout === 'vertical' ? 225 : 400;
  const previewHeight = layout === 'vertical' ? 400 : 240;

  const generate = async () => {
    setGenerating(true);
    setError(null);
    if (mediaUrl) URL.revokeObjectURL(mediaUrl);
    setMediaUrl(null);
    setProgress({ done: 0, total: 0 });
    try {
      if (format === 'gif') {
        const result = await exportAnimatedGif({
          steps,
          code,
          languageName,
          variantName,
          theme,
          layout,
          frameDelayMs,
          maxFrames: 240,
          onProgress: (done, total) => setProgress({ done, total }),
        });
        setMediaUrl(URL.createObjectURL(result.blob));
        setExtension('gif');
      } else {
        const result = await exportVideo({
          steps,
          code,
          languageName,
          variantName,
          theme,
          layout,
          frameDelayMs,
          onProgress: (done, total) => setProgress({ done, total }),
        });
        setMediaUrl(URL.createObjectURL(result.blob));
        setExtension(result.extension);
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not render the animation.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-3">
      <div
        className="absolute inset-0 bg-ink/45"
        onClick={() => {
          if (!generating) onClose();
        }}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Export animation"
        tabIndex={-1}
        className="animate-menu-in relative flex max-h-[90vh] w-full max-w-lg flex-col border border-line bg-panel shadow-[var(--shadow-popover)]"
      >
        <div className="flex items-center gap-2 border-b border-line px-3 py-2">
          <Film className="h-4 w-4 text-ink-faint" />
          <span className="text-[12px] min-[1700px]:text-[14px] font-medium text-ink">Export animation</span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            disabled={generating}
            aria-label="Close animation export"
            className="ml-auto border border-line p-1 text-ink-soft disabled:opacity-30"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          <div className="text-[12px] min-[1700px]:text-[14px] text-ink-soft">Format</div>
          <div className="mt-1 grid grid-cols-2 gap-1">
            {[
              ['gif', 'Convert to GIF'],
              ['video', 'Convert to Video'],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setFormat(value as 'gif' | 'video')}
                disabled={generating}
                aria-pressed={format === value}
                className={cn(
                  'border px-1.5 py-2 text-[12px] min-[1700px]:text-[14px]',
                  format === value
                    ? 'border-ink bg-board text-ink'
                    : 'border-line bg-paper text-ink-soft',
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="mt-3 text-[12px] min-[1700px]:text-[14px] text-ink-soft">Media speed</div>
          <div className="mt-1 flex items-center gap-2 border border-line bg-paper px-2 py-1.5">
            <Gauge className="h-3 w-3 shrink-0 text-ink-faint" />
            <span className="w-9 shrink-0 font-mono text-[12px] min-[1700px]:text-[14px] text-ink-soft">
              {mediaSpeedLabel}
            </span>
            <input
              type="range"
              min={0.5}
              max={20}
              step={0.5}
              value={mediaSpeed}
              disabled={generating}
              onChange={(event) => handleMediaSpeedChange(Number(event.target.value))}
              aria-label="Media speed"
              className="deck-range min-w-0 flex-1"
              style={rangeStyle(mediaSpeedPercent)}
            />
            <span className="shrink-0 text-[12px] min-[1700px]:text-[14px] tabular-nums text-ink-soft">
              {frameDelayMs}ms/step
            </span>
          </div>

          <div className="mt-3 text-[12px] min-[1700px]:text-[14px] text-ink-soft">Layout</div>
          <div className="mt-1 grid grid-cols-2 gap-1">
            {[
              ['landscape', 'Landscape (16:9)'],
              ['vertical', 'Vertical (9:16)'],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setLayout(value as MediaLayout)}
                disabled={generating}
                aria-pressed={layout === value}
                className={cn(
                  'border px-1.5 py-1.5 text-[11px] min-[1700px]:text-[13px]',
                  layout === value
                    ? 'border-ink bg-board text-ink'
                    : 'border-line bg-paper text-ink-soft',
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="mt-3 border border-line bg-paper p-2 text-[12px] min-[1700px]:text-[14px] text-ink-soft">
            {steps.length > frameLimit
              ? `${steps.length} steps will be sampled down to ${frameLimit} frames, keeping the first and last step.`
              : `${steps.length} step${steps.length === 1 ? '' : 's'} will be rendered.`}
            {format === 'video'
              ? ' Video exports at 1440 by 810, or 810 by 1440 in vertical mode.'
              : ' GIF exports at 1440 by 810, or 810 by 1440 in vertical mode.'}
            {` The preview and the export use the media speed above (${mediaSpeedLabel}, ${frameDelayMs}ms per step), and the final frame holds for ~1.2s before the loop cut.`}
          </div>

          {steps.length > 0 && (
            <div className="mt-3 border border-line bg-paper p-2">
              <div className="flex items-center gap-2">
                <span className="text-[12px] min-[1700px]:text-[14px] text-ink-soft">Preview</span>
                <span className="ml-auto text-[12px] min-[1700px]:text-[14px] tabular-nums text-ink-soft">
                  Step {previewIndex} / {Math.max(0, steps.length - 1)}
                </span>
                <button
                  type="button"
                  onClick={() => setPreviewPlaying((playing) => !playing)}
                  disabled={steps.length <= 1}
                  aria-label={previewPlaying ? 'Pause preview' : 'Play preview'}
                  aria-pressed={previewPlaying}
                  className="border border-line bg-panel p-1 text-ink-soft hover:bg-board hover:text-ink disabled:opacity-30"
                >
                  {previewPlaying ? (
                    <Pause className="h-3 w-3" />
                  ) : (
                    <Play className="h-3 w-3" />
                  )}
                </button>
              </div>
              <canvas
                ref={previewCanvasRef}
                width={previewWidth}
                height={previewHeight}
                aria-label="Animated preview of the export at your playback speed"
                className="mt-1 max-h-56 w-full object-contain"
              />
            </div>
          )}

          <button
            type="button"
            onClick={generate}
            disabled={generating || steps.length === 0}
            className="mt-3 w-full border border-signal bg-signal px-2 py-2 text-[13px] min-[1700px]:text-[15px] font-medium text-panel disabled:opacity-40"
          >
            {generating ? 'Rendering animation…' : 'Generate animation'}
          </button>

          {(generating || progress.total > 0) && (
            <div className="mt-3">
              <div className="flex justify-between text-[12px] min-[1700px]:text-[14px] text-ink-soft">
                <span>
                  {generating
                    ? `Rendering frame ${progress.done} / ${progress.total}…`
                    : `Rendered ${progress.total} frames.`}
                </span>
                <span>
                  {progress.total ? Math.round((progress.done / progress.total) * 100) : 0}%
                </span>
              </div>
              <div className="mt-1 h-2 overflow-hidden bg-line">
                <div
                  className="h-full origin-left bg-moss transition-transform duration-150"
                  style={{
                    transform: `scaleX(${progress.total ? progress.done / progress.total : 0})`,
                  }}
                />
              </div>
            </div>
          )}

          {error && (
            <div className="mt-3 border border-signal bg-signal-soft px-2 py-1.5 text-[12px] min-[1700px]:text-[14px] text-signal">
              {error}
            </div>
          )}

          {mediaUrl && (
            <a
              href={mediaUrl}
              download={`vesolize-${slug}.${extension}`}
              className="mt-3 flex items-center justify-center gap-1.5 border border-moss bg-moss/10 px-2 py-2 text-[13px] min-[1700px]:text-[15px] text-moss"
            >
              <Download className="h-3.5 w-3.5" /> Download .{extension}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
