import { Download, Film, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useFocusTrap } from '../hooks/useFocusTrap';
import type { ExecutionStep } from '../types/cartridge';
import { cn } from '../utils/cn';
import { exportAnimatedGif } from '../utils/exportGif';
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
}

const SPEEDS = [
  { label: 'Slow', value: 450 },
  { label: 'Normal', value: 180 },
  { label: 'Fast', value: 80 },
];

export function GifExportDialog({
  open,
  onClose,
  steps,
  code,
  languageName,
  variantName,
  theme,
}: GifExportDialogProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useFocusTrap(open, panelRef, closeRef);
  const [format, setFormat] = useState<'gif' | 'video'>('gif');
  const [layout, setLayout] = useState<MediaLayout>('landscape');
  const [speed, setSpeed] = useState(180);
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [preview, setPreview] = useState<string | null>(null);
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [extension, setExtension] = useState('gif');
  const [error, setError] = useState<string | null>(null);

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

  if (!open) return null;

  const slug = languageName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const frameLimit = format === 'gif' ? 240 : 300;

  const previewFrame = (): string => {
    const canvas = document.createElement('canvas');
    canvas.width = layout === 'vertical' ? 225 : 400;
    canvas.height = layout === 'vertical' ? 400 : 240;
    const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
    renderStepToCanvas(canvas, ctx, steps[0], {
      code,
      languageName,
      variantName,
      theme,
      layout,
      stepIndex: 0,
      totalSteps: steps.length,
    });
    return canvas.toDataURL('image/png');
  };

  const generate = async () => {
    setGenerating(true);
    setError(null);
    setPreview(null);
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
          frameDelayMs: speed,
          maxFrames: 240,
          onProgress: (done, total) => setProgress({ done, total }),
        });
        setPreview(result.previewUrl);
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
          frameDelayMs: speed,
          onProgress: (done, total) => setProgress({ done, total }),
        });
        setPreview(previewFrame());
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
          <span className="text-[12px] font-medium text-ink">Export animation</span>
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
          <div className="text-[10px] text-ink-soft">Format</div>
          <div className="mt-1 grid grid-cols-2 gap-1">
            {[
              ['gif', 'GIF (README / Discord)'],
              ['video', 'Video (Social / HD)'],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setFormat(value as 'gif' | 'video')}
                disabled={generating}
                aria-pressed={format === value}
                className={cn(
                  'border px-1.5 py-2 text-[10px]',
                  format === value
                    ? 'border-ink bg-board text-ink'
                    : 'border-line bg-paper text-ink-soft',
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="mt-3 text-[10px] text-ink-soft">Playback speed</div>
          <div className="mt-1 grid grid-cols-3 gap-1">
            {SPEEDS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setSpeed(option.value)}
                disabled={generating}
                aria-pressed={speed === option.value}
                className={cn(
                  'border px-1.5 py-1.5 text-[9px]',
                  speed === option.value
                    ? 'border-ink bg-board text-ink'
                    : 'border-line bg-paper text-ink-soft',
                )}
              >
                {option.label} ({option.value}ms)
              </button>
            ))}
          </div>

          <div className="mt-3 text-[10px] text-ink-soft">Layout</div>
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
                  'border px-1.5 py-1.5 text-[9px]',
                  layout === value
                    ? 'border-ink bg-board text-ink'
                    : 'border-line bg-paper text-ink-soft',
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="mt-3 border border-line bg-paper p-2 text-[10px] text-ink-soft">
            {steps.length > frameLimit
              ? `${steps.length} steps will be sampled down to ${frameLimit} frames, keeping the first and last step.`
              : `${steps.length} step${steps.length === 1 ? '' : 's'} will be rendered.`}
            {format === 'video'
              ? ' Video exports at 1280 by 720, or 720 by 1280 in vertical mode.'
              : ' GIF exports at 1280 by 720, or 720 by 1280 in vertical mode.'}
          </div>

          <button
            type="button"
            onClick={generate}
            disabled={generating || steps.length === 0}
            className="mt-3 w-full border border-signal bg-signal px-2 py-2 text-[11px] font-medium text-panel disabled:opacity-40"
          >
            {generating ? 'Rendering animation…' : 'Generate animation'}
          </button>

          {(generating || progress.total > 0) && (
            <div className="mt-3">
              <div className="flex justify-between text-[10px] text-ink-soft">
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
            <div className="mt-3 border border-signal bg-signal-soft px-2 py-1.5 text-[10px] text-signal">
              {error}
            </div>
          )}

          {preview && (
            <div className="mt-3 border border-line bg-paper p-2">
              <div className="text-[10px] text-ink-soft">Preview frame</div>
              <img
                src={preview}
                alt="First frame of the exported animation"
                className="mt-1 max-h-56 w-full object-contain"
              />
            </div>
          )}

          {mediaUrl && (
            <a
              href={mediaUrl}
              download={`vesolize-${slug}.${extension}`}
              className="mt-3 flex items-center justify-center gap-1.5 border border-moss bg-moss/10 px-2 py-2 text-[11px] text-moss"
            >
              <Download className="h-3.5 w-3.5" /> Download .{extension}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
