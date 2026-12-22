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

export async function exportAnimatedGif({
  steps,
  code,
  languageName,
  variantName,
  theme,
  layout = 'landscape',
  frameDelayMs,
  maxFrames = 100,
  onProgress,
}: GifExportOptions): Promise<GifExportResult> {
  const width = layout === 'vertical' ? 720 : 1280;
  const height = layout === 'vertical' ? 1280 : 720;
  const tweenCount = frameDelayMs <= 100 ? 2 : 3;
  const stepLimit = Math.max(
    1,
    Math.floor((maxFrames - 1) / (tweenCount + 1)) + 1,
  );
  const frames = sampleSteps(steps, stepLimit);
  const perFrameDelay = Math.max(20, Math.round(frameDelayMs / (tweenCount + 1)));
  const totalWrites =
    frames.length <= 1 ? 1 : 1 + (frames.length - 1) * (tweenCount + 1);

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

  const meta = (index: number) => ({
    code,
    languageName,
    variantName: variantName ?? null,
    theme,
    layout,
    stepIndex: index,
    totalSteps: frames.length,
  });

  const writeFrame = async (canvas: HTMLCanvasElement, delay: number) => {
    const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
    const image = ctx.getImageData(0, 0, width, height);
    const palette = quantize(image.data, 256);
    const indexed = applyPalette(image.data, palette);
    gif.writeFrame(indexed, width, height, { palette, delay });
    if (!previewUrl) previewUrl = canvas.toDataURL('image/png');
    written += 1;
    onProgress?.(written, totalWrites);
    await new Promise((resolve) => window.setTimeout(resolve, 0));
  };

  renderStepToCanvas(previous, previousCtx, frames[0], meta(0));
  await writeFrame(previous, perFrameDelay);

  for (let index = 1; index < frames.length; index += 1) {
    renderStepToCanvas(current, currentCtx, frames[index], meta(index));
    for (let tween = 1; tween <= tweenCount; tween += 1) {
      drawBlend(blendCtx, previous, current, tween / (tweenCount + 1), width, height);
      await writeFrame(blend, perFrameDelay);
    }
    await writeFrame(current, perFrameDelay);
    previousCtx.drawImage(current, 0, 0);
  }

  gif.finish();
  const bytes = gif.bytes();
  return {
    blob: new Blob([bytes.buffer as ArrayBuffer], { type: 'image/gif' }),
    previewUrl,
  };
}
