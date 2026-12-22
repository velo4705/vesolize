import { GIFEncoder, applyPalette, quantize } from 'gifenc';
import type { ExecutionStep } from '../types/cartridge';
import {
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
  const frames = sampleSteps(steps, maxFrames);
  const width = layout === 'vertical' ? 450 : 800;
  const height = layout === 'vertical' ? 800 : 480;

  const hiCanvas = document.createElement('canvas');
  hiCanvas.width = width * 2;
  hiCanvas.height = height * 2;
  const hi = hiCanvas.getContext('2d') as CanvasRenderingContext2D;

  const outCanvas = document.createElement('canvas');
  outCanvas.width = width;
  outCanvas.height = height;
  const out = outCanvas.getContext('2d') as CanvasRenderingContext2D;

  const gif = GIFEncoder();
  let previewUrl = '';

  for (let index = 0; index < frames.length; index += 1) {
    renderStepToCanvas(hiCanvas, hi, frames[index], {
      code,
      languageName,
      variantName: variantName ?? null,
      theme,
      layout,
      stepIndex: index,
      totalSteps: frames.length,
    });
    out.clearRect(0, 0, width, height);
    out.drawImage(hiCanvas, 0, 0, width, height);
    const image = out.getImageData(0, 0, width, height);
    const palette = quantize(image.data, 256);
    const indexed = applyPalette(image.data, palette);
    gif.writeFrame(indexed, width, height, { palette, delay: frameDelayMs });
    if (index === 0) previewUrl = outCanvas.toDataURL('image/png');
    onProgress?.(index + 1, frames.length);
    await new Promise((resolve) => window.setTimeout(resolve, 0));
  }

  gif.finish();
  const bytes = gif.bytes();
  return {
    blob: new Blob([bytes.buffer as ArrayBuffer], { type: 'image/gif' }),
    previewUrl,
  };
}
