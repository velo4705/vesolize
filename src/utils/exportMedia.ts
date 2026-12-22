import type { ExecutionStep } from '../types/cartridge';

export type MediaTheme = 'light' | 'dark';
export type MediaLayout = 'landscape' | 'vertical';

export interface RenderMeta {
  code: string;
  languageName: string;
  variantName: string | null;
  theme: MediaTheme;
  layout: MediaLayout;
  stepIndex: number;
  totalSteps: number;
}

export interface MediaExportOptions extends Omit<RenderMeta, 'stepIndex' | 'totalSteps'> {
  steps: ExecutionStep<unknown>[];
  frameDelayMs: number;
  onProgress?: (done: number, total: number) => void;
}

export interface VideoExportResult {
  blob: Blob;
  mimeType: string;
  extension: 'mp4' | 'webm';
}

const WIDTH = 800;
const HEIGHT = 480;
const VERTICAL_WIDTH = 450;
const VERTICAL_HEIGHT = 800;

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface ThemeColors {
  bg: string;
  panel: string;
  ink: string;
  soft: string;
  faint: string;
  line: string;
  signal: string;
  moss: string;
  blueprint: string;
  ochre: string;
  console: string;
  consoleText: string;
}

const THEMES: Record<MediaTheme, ThemeColors> = {
  light: {
    bg: '#f1ecdf',
    panel: '#f8f5ec',
    ink: '#2b2f29',
    soft: '#62675d',
    faint: '#666b61',
    line: '#d5cfc0',
    signal: '#b8432a',
    moss: '#4f6b46',
    blueprint: '#2f607c',
    ochre: '#8e5f18',
    console: '#181b17',
    consoleText: '#d7e6c9',
  },
  dark: {
    bg: '#120f13',
    panel: '#1a151a',
    ink: '#ede6ea',
    soft: '#b9adb4',
    faint: '#988c94',
    line: '#3a2f38',
    signal: '#e07a86',
    moss: '#8db59a',
    blueprint: '#8aa7cf',
    ochre: '#b9a0c9',
    console: '#100d10',
    consoleText: '#e6d9df',
  },
};

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function truncate(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let result = text;
  while (result.length > 1 && ctx.measureText(`${result}…`).width > maxWidth) {
    result = result.slice(0, -1);
  }
  return `${result}…`;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
      if (lines.length === maxLines) break;
    } else {
      line = next;
    }
  }
  if (lines.length < maxLines && line) lines.push(line);
  if (lines.length === maxLines) {
    lines[maxLines - 1] = truncate(ctx, lines[maxLines - 1], maxWidth);
  }
  return lines;
}

function drawBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  colors: ThemeColors,
) {
  ctx.fillStyle = colors.panel;
  ctx.fillRect(x, y, width, height);
  ctx.strokeStyle = colors.line;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1);
}

function drawPill(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  colors: ThemeColors,
  accent = colors.blueprint,
) {
  ctx.font = '500 11px "IBM Plex Mono", monospace';
  const width = ctx.measureText(text).width + 14;
  roundRect(ctx, x, y, width, 20, 3);
  ctx.fillStyle = colors.panel;
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.fillText(text, x + 7, y + 14);
  return width;
}

function drawCodePane(
  ctx: CanvasRenderingContext2D,
  step: ExecutionStep<unknown>,
  code: string,
  colors: ThemeColors,
  rect: Rect,
) {
  const { x, y, w: width, h: height } = rect;
  drawBar(ctx, x, y, width, height, colors);
  ctx.fillStyle = colors.ink;
  ctx.font = '600 11px "Instrument Sans", sans-serif';
  ctx.fillText('Code', x + 10, y + 18);

  ctx.font = '12px "IBM Plex Mono", monospace';
  const charWidth = ctx.measureText('M').width;
  const lineHeight = 18;
  const lines = code.split('\n');
  const activeFrom = step.activeSpan?.from ?? 0;
  const activeTo = step.activeSpan?.to ?? activeFrom;
  let activeLine = 0;
  let running = 0;
  for (let index = 0; index < lines.length; index += 1) {
    if (activeFrom <= running + lines[index].length) {
      activeLine = index;
      break;
    }
    running += lines[index].length + 1;
  }

  const visibleCount = Math.max(3, Math.floor((height - 44) / lineHeight));
  const startLine = Math.max(0, activeLine - Math.floor(visibleCount / 2));
  const visible = lines.slice(startLine, startLine + visibleCount);
  const maxChars = Math.floor((width - 34) / charWidth);
  let lineStart = lines.slice(0, startLine).reduce((sum, line) => sum + line.length + 1, 0);

  visible.forEach((line, index) => {
    const lineNumber = startLine + index + 1;
    const drawY = y + 42 + index * lineHeight;
    ctx.fillStyle = colors.faint;
    ctx.font = '10px "IBM Plex Mono", monospace';
    ctx.fillText(String(lineNumber).padStart(2, ' '), x + 8, drawY);

    const isActiveLine = startLine + index === activeLine;
    let text = line;
    let offset = 0;
    if (isActiveLine && line.length > maxChars) {
      const activeColumn = Math.max(0, activeFrom - lineStart);
      offset = Math.max(0, Math.min(line.length - maxChars, activeColumn - Math.floor(maxChars / 2)));
      text = line.slice(offset, offset + maxChars);
    } else {
      text = text.slice(0, maxChars);
    }

    const textX = x + 30;
    ctx.font = '12px "IBM Plex Mono", monospace';
    ctx.fillStyle = colors.soft;
    ctx.fillText(text, textX, drawY);

    if (isActiveLine) {
      const localFrom = Math.max(0, activeFrom - lineStart - offset);
      const localTo = Math.max(localFrom, Math.min(text.length, activeTo - lineStart - offset));
      if (localTo > localFrom) {
        const highlightX = textX + localFrom * charWidth;
        const highlightW = Math.max(charWidth, (localTo - localFrom) * charWidth);
        ctx.save();
        ctx.shadowColor = colors.signal;
        ctx.shadowBlur = 10;
        ctx.fillStyle = colors.signal;
        roundRect(ctx, highlightX - 1, drawY - 12, highlightW + 2, 16, 2);
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = colors.panel;
        ctx.fillText(text.slice(localFrom, localTo), highlightX, drawY);
      }
    }
    lineStart += line.length + 1;
  });
}

function drawOutputBox(
  ctx: CanvasRenderingContext2D,
  step: ExecutionStep<unknown>,
  colors: ThemeColors,
  rect: Rect,
) {
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 3);
  ctx.fillStyle = colors.console;
  ctx.fill();
  ctx.strokeStyle = colors.line;
  ctx.stroke();
  ctx.fillStyle = colors.consoleText;
  ctx.font = '9px "IBM Plex Mono", monospace';
  ctx.fillText('Output', rect.x + 8, rect.y + 14);
  const output = step.output || '(waiting for output)';
  const maxLines = Math.max(1, Math.floor((rect.h - 22) / 13));
  const lines = wrapText(ctx, output.slice(-300), rect.w - 24, maxLines);
  lines.forEach((line, index) => {
    ctx.fillText(line, rect.x + 8, rect.y + 30 + index * 13);
  });
}

function drawGrid(
  ctx: CanvasRenderingContext2D,
  grid: string[],
  x: number,
  y: number,
  width: number,
  height: number,
  colors: ThemeColors,
  active?: { x: number; y: number } | null,
) {
  const rows = Math.min(grid.length, 20);
  const cols = Math.min(Math.max(...grid.map((row) => row.length), 1), 32);
  const cell = Math.max(4, Math.min((width - 8) / cols, (height - 8) / rows));
  const startX = x + (width - cols * cell) / 2;
  const startY = y + (height - rows * cell) / 2;
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const char = grid[row]?.[col] ?? ' ';
      const isActive = active?.x === col && active?.y === row;
      ctx.fillStyle = isActive
        ? colors.signal
        : char === ' '
          ? colors.bg
          : colors.panel;
      ctx.fillRect(startX + col * cell, startY + row * cell, cell - 0.5, cell - 0.5);
      if (char !== ' ') {
        ctx.fillStyle = isActive ? colors.panel : colors.soft;
        ctx.font = `${Math.max(5, cell * 0.6)}px "IBM Plex Mono", monospace`;
        ctx.fillText(char, startX + col * cell + 1, startY + row * cell + cell * 0.7);
      }
    }
  }
}

function drawStack(
  ctx: CanvasRenderingContext2D,
  stack: unknown[],
  x: number,
  y: number,
  width: number,
  height: number,
  colors: ThemeColors,
) {
  const items = stack.slice(-8).reverse();
  const blockHeight = Math.min(32, (height - 16) / Math.max(1, items.length));
  items.forEach((item, index) => {
    const blockY = y + height - (index + 1) * (blockHeight + 4);
    roundRect(ctx, x + 12, blockY, width - 24, blockHeight, 3);
    ctx.fillStyle = index === 0 ? colors.signal : colors.panel;
    ctx.fill();
    ctx.strokeStyle = index === 0 ? colors.signal : colors.line;
    ctx.stroke();
    ctx.fillStyle = index === 0 ? colors.panel : colors.ink;
    ctx.font = '11px "IBM Plex Mono", monospace';
    const text = Array.isArray(item) ? `[${item.length}]` : String(item);
    ctx.fillText(truncate(ctx, text, width - 44), x + 20, blockY + blockHeight / 2 + 4);
  });
}

function drawTape(
  ctx: CanvasRenderingContext2D,
  cells: Record<string, unknown> | unknown[],
  pointer: number,
  x: number,
  y: number,
  width: number,
  height: number,
  colors: ThemeColors,
) {
  const count = 15;
  const start = Math.max(0, pointer - 7);
  const cellWidth = (width - 16) / count;
  const cellHeight = Math.min(54, height * 0.42);
  const top = y + 50;
  for (let index = 0; index < count; index += 1) {
    const address = start + index;
    const value = Array.isArray(cells) ? cells[address] : cells[address];
    const active = address === pointer;
    const cx = x + 8 + index * cellWidth;
    roundRect(ctx, cx + 1, top, cellWidth - 3, cellHeight, 3);
    ctx.fillStyle = active ? colors.signal : colors.panel;
    ctx.fill();
    ctx.strokeStyle = active ? colors.signal : colors.line;
    ctx.stroke();
    ctx.fillStyle = active ? colors.panel : colors.ink;
    ctx.font = '10px "IBM Plex Mono", monospace';
    ctx.fillText(String(value ?? 0).slice(0, 4), cx + 5, top + 22);
    ctx.fillStyle = active ? colors.panel : colors.faint;
    ctx.font = '7px "IBM Plex Mono", monospace';
    ctx.fillText(String(address), cx + 4, top + cellHeight - 5);
  }
  ctx.fillStyle = colors.signal;
  ctx.beginPath();
  ctx.moveTo(x + 8 + (pointer - start + 0.5) * cellWidth, top - 12);
  ctx.lineTo(x + 8 + (pointer - start + 0.5) * cellWidth - 5, top - 4);
  ctx.lineTo(x + 8 + (pointer - start + 0.5) * cellWidth + 5, top - 4);
  ctx.closePath();
  ctx.fill();
}

function drawRegisters(
  ctx: CanvasRenderingContext2D,
  registers: unknown,
  x: number,
  y: number,
  width: number,
  height: number,
  colors: ThemeColors,
) {
  const entries: Array<[string, unknown]> = Array.isArray(registers)
    ? registers.map((value, index) => [String(index), value])
    : Object.entries(registers as Record<string, unknown>);
  const shown = entries.slice(0, 12);
  const cols = 3;
  const cellW = (width - 20) / cols;
  const cellH = Math.min(44, (height - 20) / Math.ceil(shown.length / cols));
  shown.forEach(([name, value], index) => {
    const cx = x + 10 + (index % cols) * cellW;
    const cy = y + 12 + Math.floor(index / cols) * cellH;
    roundRect(ctx, cx, cy, cellW - 6, cellH - 6, 3);
    ctx.fillStyle = colors.panel;
    ctx.fill();
    ctx.strokeStyle = colors.line;
    ctx.stroke();
    ctx.fillStyle = colors.faint;
    ctx.font = '8px "Instrument Sans", sans-serif';
    ctx.fillText(name.slice(0, 10), cx + 5, cy + 12);
    ctx.fillStyle = colors.ink;
    ctx.font = '11px "IBM Plex Mono", monospace';
    ctx.fillText(String(typeof value === 'object' ? JSON.stringify(value) : value).slice(0, 12), cx + 5, cy + 27);
  });
}

function drawGeneric(
  ctx: CanvasRenderingContext2D,
  state: Record<string, unknown>,
  x: number,
  y: number,
  width: number,
  height: number,
  colors: ThemeColors,
) {
  const entries = Object.entries(state)
    .filter(([, value]) => value !== null && typeof value !== 'function')
    .slice(0, 8);
  entries.forEach(([key, value], index) => {
    const cardW = (width - 24) / 2;
    const cardH = 42;
    const cx = x + 8 + (index % 2) * (cardW + 8);
    const cy = y + 8 + Math.floor(index / 2) * (cardH + 8);
    if (cy + cardH > y + height) return;
    roundRect(ctx, cx, cy, cardW, cardH, 3);
    ctx.fillStyle = colors.panel;
    ctx.fill();
    ctx.strokeStyle = colors.line;
    ctx.stroke();
    ctx.fillStyle = colors.faint;
    ctx.font = '8px "Instrument Sans", sans-serif';
    ctx.fillText(key, cx + 6, cy + 13);
    ctx.fillStyle = colors.ink;
    ctx.font = '10px "IBM Plex Mono", monospace';
    const text = Array.isArray(value) ? `[${value.length}]` : typeof value === 'object' ? '{…}' : String(value);
    ctx.fillText(truncate(ctx, text, cardW - 12), cx + 6, cy + 30);
  });
}

function drawMachinePane(
  ctx: CanvasRenderingContext2D,
  step: ExecutionStep<unknown>,
  colors: ThemeColors,
  rect: Rect,
  includeOutput = true,
) {
  const { x, y, w: width, h: height } = rect;
  drawBar(ctx, x, y, width, height, colors);
  ctx.fillStyle = colors.ink;
  ctx.font = '600 11px "Instrument Sans", sans-serif';
  ctx.fillText('Machine', x + 10, y + 18);

  const state = (step.machineState ?? {}) as Record<string, unknown>;
  const outputH = includeOutput ? Math.min(90, Math.max(58, height * 0.22)) : 0;
  const visualY = y + 30;
  const visualH = Math.max(70, height - 30 - outputH - (includeOutput ? 8 : 0));

  if (Array.isArray(state.stack)) {
    drawStack(ctx, state.stack, x + 8, visualY, width - 16, visualH, colors);
  } else if (Array.isArray(state.grid) && typeof state.grid[0] === 'string') {
    const ip = state.ip as { x?: number; y?: number } | undefined;
    drawGrid(ctx, state.grid as string[], x + 8, visualY, width - 16, visualH, colors, ip ? { x: ip.x ?? 0, y: ip.y ?? 0 } : null);
  } else if (state.cells && (state.pointer !== undefined || state.tape)) {
    drawTape(
      ctx,
      state.cells as Record<string, unknown> | unknown[],
      Number(state.pointer ?? state.head ?? 0),
      x + 8,
      visualY,
      width - 16,
      visualH,
      colors,
    );
  } else if (state.registers) {
    drawRegisters(ctx, state.registers, x + 8, visualY, width - 16, visualH, colors);
  } else if (Array.isArray(state.variables)) {
    drawGeneric(
      ctx,
      Object.fromEntries(
        (state.variables as Array<{ name?: string; value?: unknown }>).map((item) => [
          item.name ?? 'var',
          item.value,
        ]),
      ),
      x + 8,
      visualY,
      width - 16,
      visualH,
      colors,
    );
  } else {
    drawGeneric(ctx, state, x + 8, visualY, width - 16, visualH, colors);
  }

  if (includeOutput) {
    drawOutputBox(ctx, step, colors, {
      x: x + 8,
      y: y + height - outputH - 8,
      w: width - 16,
      h: outputH,
    });
  }
}

function drawNarrator(
  ctx: CanvasRenderingContext2D,
  step: ExecutionStep<unknown>,
  colors: ThemeColors,
  rect: Rect,
) {
  drawBar(ctx, rect.x, rect.y, rect.w, rect.h, colors);
  ctx.fillStyle = colors.faint;
  ctx.font = '8px "Instrument Sans", sans-serif';
  ctx.fillText('Narrator', rect.x + 10, rect.y + 14);

  ctx.font = '12px "Instrument Sans", sans-serif';
  const maxLines = Math.max(1, Math.floor((rect.h - 28) / 15));
  const lines = wrapText(ctx, step.narration, rect.w - 20, maxLines);
  const tokens = lines.join(' ').split(/(\b[A-Za-z]{1,2}\d+\b|\b(?:PC|SP|RA|IP)\b|-?\d+)/g);
  let drawX = rect.x + 10;
  let drawY = rect.y + 30;
  for (const token of tokens) {
    if (!token) continue;
    const emphasized = /^[A-Za-z]{1,2}\d+$|^(?:PC|SP|RA|IP)$|^-?\d+$/.test(token);
    ctx.font = emphasized
      ? '600 12px "Instrument Sans", sans-serif'
      : '12px "Instrument Sans", sans-serif';
    const tokenWidth = ctx.measureText(token).width;
    if (drawX + tokenWidth > rect.x + rect.w - 10) {
      drawX = rect.x + 10;
      drawY += 15;
      if (drawY > rect.y + rect.h - 6) break;
    }
    ctx.fillStyle = emphasized ? colors.ink : colors.soft;
    ctx.fillText(token, drawX, drawY);
    drawX += tokenWidth;
  }
}

function drawLandscapeFrame(
  ctx: CanvasRenderingContext2D,
  step: ExecutionStep<unknown>,
  index: number,
  total: number,
  code: string,
  languageName: string,
  variantName: string | null,
  colors: ThemeColors,
) {
  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.fillStyle = colors.panel;
  ctx.fillRect(0, 0, WIDTH, 44);
  ctx.strokeStyle = colors.line;
  ctx.beginPath();
  ctx.moveTo(0, 44.5);
  ctx.lineTo(WIDTH, 44.5);
  ctx.stroke();

  ctx.font = '700 15px "Instrument Sans", sans-serif';
  ctx.fillStyle = colors.ink;
  ctx.fillText('v', 16, 28);
  const vWidth = ctx.measureText('v').width;
  ctx.fillStyle = colors.signal;
  ctx.fillText('ESO', 16 + vWidth, 28);
  const esoWidth = ctx.measureText('ESO').width;
  ctx.fillStyle = colors.ink;
  ctx.fillText('lize', 16 + vWidth + esoWidth, 28);

  let pillX = 120;
  pillX += drawPill(ctx, languageName, pillX, 12, colors) + 8;
  if (variantName) drawPill(ctx, variantName, pillX, 12, colors, colors.moss);

  ctx.fillStyle = colors.faint;
  ctx.font = '10px "IBM Plex Mono", monospace';
  const counter = `Step ${index} / ${Math.max(0, total - 1)}`;
  ctx.fillText(counter, WIDTH - ctx.measureText(counter).width - 16, 27);

  drawCodePane(ctx, step, code, colors, { x: 16, y: 52, w: 380, h: 352 });
  drawMachinePane(ctx, step, colors, { x: 412, y: 52, w: 372, h: 352 });
  drawNarrator(ctx, step, colors, { x: 16, y: 414, w: 768, h: 54 });
}

function drawVerticalFrame(
  ctx: CanvasRenderingContext2D,
  step: ExecutionStep<unknown>,
  index: number,
  total: number,
  code: string,
  languageName: string,
  variantName: string | null,
  colors: ThemeColors,
) {
  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, VERTICAL_WIDTH, VERTICAL_HEIGHT);

  ctx.fillStyle = colors.panel;
  ctx.fillRect(0, 0, VERTICAL_WIDTH, 32);
  ctx.strokeStyle = colors.line;
  ctx.beginPath();
  ctx.moveTo(0, 32.5);
  ctx.lineTo(VERTICAL_WIDTH, 32.5);
  ctx.stroke();

  ctx.font = '700 13px "Instrument Sans", sans-serif';
  ctx.fillStyle = colors.ink;
  ctx.fillText('v', 10, 21);
  const vWidth = ctx.measureText('v').width;
  ctx.fillStyle = colors.signal;
  ctx.fillText('ESO', 10 + vWidth, 21);
  const esoWidth = ctx.measureText('ESO').width;
  ctx.fillStyle = colors.ink;
  ctx.fillText('lize', 10 + vWidth + esoWidth, 21);

  const label = variantName ? `${languageName}: ${variantName}` : languageName;
  drawPill(ctx, label.length > 22 ? `${label.slice(0, 22)}…` : label, 96, 6, colors);
  ctx.fillStyle = colors.faint;
  ctx.font = '8px "IBM Plex Mono", monospace';
  const counter = `${index}/${Math.max(0, total - 1)}`;
  ctx.fillText(counter, VERTICAL_WIDTH - ctx.measureText(counter).width - 8, 20);

  drawCodePane(ctx, step, code, colors, { x: 10, y: 38, w: 430, h: 196 });
  drawMachinePane(ctx, step, colors, { x: 10, y: 240, w: 430, h: 292 }, false);
  drawOutputBox(ctx, step, colors, { x: 10, y: 538, w: 430, h: 72 });
  drawNarrator(ctx, step, colors, { x: 10, y: 616, w: 430, h: 174 });
}

export function renderStepToCanvas(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  step: ExecutionStep<unknown>,
  meta: RenderMeta,
) {
  const logicalW = meta.layout === 'landscape' ? WIDTH : VERTICAL_WIDTH;
  const logicalH = meta.layout === 'landscape' ? HEIGHT : VERTICAL_HEIGHT;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.scale(canvas.width / logicalW, canvas.height / logicalH);
  const colors = THEMES[meta.theme];
  if (meta.layout === 'landscape') {
    drawLandscapeFrame(
      ctx,
      step,
      meta.stepIndex,
      meta.totalSteps,
      meta.code,
      meta.languageName,
      meta.variantName,
      colors,
    );
  } else {
    drawVerticalFrame(
      ctx,
      step,
      meta.stepIndex,
      meta.totalSteps,
      meta.code,
      meta.languageName,
      meta.variantName,
      colors,
    );
  }
  ctx.restore();
}

export function sampleSteps(
  steps: ExecutionStep<unknown>[],
  maxFrames: number,
): ExecutionStep<unknown>[] {
  if (steps.length <= maxFrames) return steps;
  const sampled: ExecutionStep<unknown>[] = [];
  for (let index = 0; index < maxFrames; index += 1) {
    sampled.push(steps[Math.round((index * (steps.length - 1)) / (maxFrames - 1))]);
  }
  sampled[0] = steps[0];
  sampled[sampled.length - 1] = steps[steps.length - 1];
  return sampled;
}

export async function exportVideo({
  steps,
  code,
  languageName,
  variantName,
  theme,
  layout,
  frameDelayMs,
  onProgress,
}: MediaExportOptions): Promise<VideoExportResult> {
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('This browser does not support MediaRecorder.');
  }
  if (steps.length === 0) throw new Error('There are no steps to export.');

  const frames = sampleSteps(steps, 300);
  const canvas = document.createElement('canvas');
  canvas.width = layout === 'landscape' ? 1280 : 720;
  canvas.height = layout === 'landscape' ? 720 : 1280;
  canvas.style.cssText = 'position:fixed;left:-10000px;top:0;';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  const stream = canvas.captureStream(30);
  const candidates = [
    'video/mp4;codecs=avc1',
    'video/webm;codecs=vp9',
    'video/webm',
  ];
  const mimeType =
    candidates.find((candidate) => MediaRecorder.isTypeSupported(candidate)) ?? '';
  const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
  const chunks: Blob[] = [];
  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) chunks.push(event.data);
  };
  const stopped = new Promise<void>((resolve) => {
    recorder.onstop = () => resolve();
  });

  recorder.start(100);
  try {
    for (let index = 0; index < frames.length; index += 1) {
      renderStepToCanvas(canvas, ctx, frames[index], {
        code,
        languageName,
        variantName,
        theme,
        layout,
        stepIndex: index,
        totalSteps: frames.length,
      });
      onProgress?.(index + 1, frames.length);
      await new Promise((resolve) => window.setTimeout(resolve, frameDelayMs));
    }
    await new Promise((resolve) => window.setTimeout(resolve, 1200));
  } finally {
    recorder.stop();
    await stopped;
    stream.getTracks().forEach((track) => track.stop());
    canvas.remove();
  }

  const actualMime = recorder.mimeType || mimeType || 'video/webm';
  return {
    blob: new Blob(chunks, { type: actualMime }),
    mimeType: actualMime,
    extension: actualMime.includes('mp4') ? 'mp4' : 'webm',
  };
}
