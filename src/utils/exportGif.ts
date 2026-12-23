import { GIFEncoder, applyPalette, quantize } from 'gifenc';
import type { ExecutionStep } from '../types/cartridge';
import {
  drawBlend,
  renderStepToCanvas,
  sampleSteps,
  type MediaLayout,
  type MediaTheme,
} from './exportMedia';

export type GifTheme = MediaTheme;

export interface GifExportOptions {
  steps: ExecutionStep<unknown>[];
  code: string;
  languageName: string;
  variantName?: string | null;
  theme: GifTheme;
  layout?: MediaLayout;
  frameDelayMs: number;
  maxFrames?: number;
  onProgress?: (done: number, total: number) => void;
}

export interface GifExportResult {
  blob: Blob;
  previewUrl: string;
}

export interface GifFramePlan {
  /** Execution steps actually shown (after any sampling). */
  stepCount: number;
  /** Crossfade frames inserted between consecutive shown steps. */
  tweenCount: number;
  /** Delay written into every frame, in ms (multiple of GIF's 10ms unit). */
  perFrameDelayMs: number;
  /** Total frames that will be encoded. */
  totalFrames: number;
  /** End pause: how long the final frame holds before the GIF loops. */
  finalDelayMs: number;
}

/**
 * Export delay per step for a playback-speed multiplier, matching the
 * control-panel model (interval = 1000 / speed). Floored at 50ms, the
 * shortest frame interval GIF decoders reliably honor.
 */
export function frameDelayForSpeed(speed: number): number {
  const safeSpeed = Number.isFinite(speed) && speed > 0 ? speed : 1;
  return Math.max(50, Math.round(1000 / safeSpeed));
}

function roundTo10(value: number): number {
  return Math.max(10, Math.round(value / 10) * 10);
}

/**
 * Decide how to spend the GIF frame budget.
 *
 * Quality priorities, in order:
 * 1. Show as many real execution steps as possible — a crossfade between two
 *    distant states still looks like skipping, so tweens are sacrificed
 *    before steps are sampled away.
 * 2. Keep the encoded frame interval near 60ms (GIF decoders get unreliable
 *    below 50ms), crossfading smoothly when the budget allows.
 */
export function planGifFrames(
  availableSteps: number,
  frameDelayMs: number,
  maxFrames: number,
): GifFramePlan {
  const steps = Math.max(1, availableSteps);
  const budget = Math.max(1, maxFrames);

  // Tween frames that would put the interval near 60ms at the chosen speed.
  let tweenCount = Math.min(7, Math.max(1, Math.round(frameDelayMs / 60) - 1));
  const framesFor = (shownSteps: number, tweens: number) =>
    shownSteps <= 1 ? 1 : 1 + (shownSteps - 1) * (tweens + 1);

  // Sacrifice tweens before sampling steps: find the largest tween count
  // that still shows every step within budget.
  while (tweenCount > 0 && framesFor(steps, tweenCount) > budget) {
    tweenCount -= 1;
  }

  const stepCount =
    tweenCount === 0
      ? Math.min(steps, budget)
      : Math.min(steps, Math.floor((budget - 1) / (tweenCount + 1)) + 1);

  const divisor = tweenCount + 1;
  const perFrameDelayMs =
    tweenCount > 0
      ? Math.max(50, roundTo10(frameDelayMs / divisor))
      : Math.max(50, roundTo10(frameDelayMs));

  // End pause before the loop cut: ~1.2s on the final frame (kept within
  // 1–1.5s even when frames themselves are longer than that).
  const finalDelayMs = Math.min(1500, Math.max(perFrameDelayMs, 1200));

  return {
    stepCount,
    tweenCount,
    perFrameDelayMs,
    totalFrames: framesFor(stepCount, tweenCount),
    finalDelayMs,
  };
}

export async function exportAnimatedGif({
  steps,
  code,
  languageName,
  variantName,
  theme,
  layout = 'landscape',
  frameDelayMs,
  maxFrames = 240,
  onProgress,
}: GifExportOptions): Promise<GifExportResult> {
  const width = layout === 'vertical' ? 1080 : 1920;
  const height = layout === 'vertical' ? 1920 : 1080;
  const plan = planGifFrames(steps.length, frameDelayMs, maxFrames);
  const frames = sampleSteps(steps, plan.stepCount);
  const { tweenCount, perFrameDelayMs, finalDelayMs } = plan;

  const meta = (index: number) => ({
    code,
    languageName,
    variantName: variantName ?? null,
    theme,
    layout,
    stepIndex: index,
    totalSteps: frames.length,
    flatBackdrop: true,
  });

  // Supersample step frames at 1.5x and downsample with high-quality
  // smoothing so text and 1px lines keep clean anti-aliasing at the final
  // 1080p resolution (a full 2x canvas at this size is costly in memory).
  const SUPER_SAMPLE = 1.5;
  const hiPrevious = document.createElement('canvas');
  hiPrevious.width = Math.round(width * SUPER_SAMPLE);
  hiPrevious.height = Math.round(height * SUPER_SAMPLE);
  const hiPreviousCtx = hiPrevious.getContext('2d') as CanvasRenderingContext2D;
  const hiCurrent = document.createElement('canvas');
  hiCurrent.width = Math.round(width * SUPER_SAMPLE);
  hiCurrent.height = Math.round(height * SUPER_SAMPLE);
  const hiCurrentCtx = hiCurrent.getContext('2d') as CanvasRenderingContext2D;

  const previous = document.createElement('canvas');
  previous.width = width;
  previous.height = height;
  const previousCtx = previous.getContext('2d') as CanvasRenderingContext2D;
  const current = document.createElement('canvas');
  current.width = width;
  current.height = height;
  const currentCtx = current.getContext('2d') as CanvasRenderingContext2D;
  const blend = document.createElement('canvas');
  blend.width = width;
  blend.height = height;
  const blendCtx = blend.getContext('2d') as CanvasRenderingContext2D;

  const gif = GIFEncoder();
  let previewUrl = '';
  let written = 0;

  const writeFrame = async (canvas: HTMLCanvasElement, isFinal: boolean) => {
    const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
    const image = ctx.getImageData(0, 0, width, height);
    // Per-frame palette (all 256 slots for this exact frame). A single
    // shared palette starved anti-aliased edges to ~110 colors and snapped
    // crossfade colors back to their endpoint colors, which read as both
    // pixelation and skipped frames. The flat backdrop (see
    // renderStepToCanvas) keeps this palette for content instead of a
    // full-frame gradient, so no dithering noise is needed to hide banding.
    const palette = quantize(image.data, 256);
    const indexed = applyPalette(image.data, palette);
    gif.writeFrame(indexed, width, height, {
      palette,
      delay: isFinal ? finalDelayMs : perFrameDelayMs,
      ...(written === 0 ? { repeat: 0 } : {}),
    });
    if (!previewUrl) previewUrl = canvas.toDataURL('image/png');
    written += 1;
    onProgress?.(written, plan.totalFrames);
    await new Promise((resolve) => window.setTimeout(resolve, 0));
  };

  const renderDownsampled = (
    hi: HTMLCanvasElement,
    hiCtx: CanvasRenderingContext2D,
    outCtx: CanvasRenderingContext2D,
    index: number,
  ) => {
    renderStepToCanvas(hi, hiCtx, frames[index], meta(index));
    outCtx.clearRect(0, 0, width, height);
    outCtx.imageSmoothingEnabled = true;
    outCtx.imageSmoothingQuality = 'high';
    outCtx.drawImage(hi, 0, 0, width, height);
  };

  renderDownsampled(hiPrevious, hiPreviousCtx, previousCtx, 0);
  await writeFrame(previous, frames.length === 1);

  for (let index = 1; index < frames.length; index += 1) {
    const isLast = index === frames.length - 1;
    renderDownsampled(hiCurrent, hiCurrentCtx, currentCtx, index);
    for (let tween = 1; tween <= tweenCount; tween += 1) {
      drawBlend(blendCtx, previous, current, tween / (tweenCount + 1), width, height);
      await writeFrame(blend, false);
    }
    await writeFrame(current, isLast);
    previousCtx.clearRect(0, 0, width, height);
    previousCtx.drawImage(current, 0, 0);
  }

  gif.finish();
  const bytes = gif.bytes();
  return {
    blob: new Blob([bytes.buffer as ArrayBuffer], { type: 'image/gif' }),
    previewUrl,
  };
}
