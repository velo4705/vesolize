import type { ExecutionStep } from '../types/cartridge';
import { formatCellAscii, formatHex } from './format';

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
  /** Solid background instead of the gradient (used for palette-limited GIF). */
  flatBackdrop?: boolean;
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

function drawCodePane(
  ctx: CanvasRenderingContext2D,
  step: ExecutionStep<unknown>,
  code: string,
  colors: ThemeColors,
  rect: Rect,
  chrome = true,
) {
  const { x, y, w: width, h: height } = rect;
  if (chrome) drawBar(ctx, x, y, width, height, colors);
  ctx.fillStyle = chrome ? colors.ink : colors.faint;
  ctx.font = chrome
    ? '600 11px "Instrument Sans", sans-serif'
    : '9px "Instrument Sans", sans-serif';
  ctx.fillText('Code', x + (chrome ? 10 : 0), y + (chrome ? 18 : 11));

  const gutterWidth = chrome ? 30 : 36;
  const lines = code.split('\n');
  const maxLineLength = Math.max(1, ...lines.map((line) => line.length));
  const desiredLines = Math.min(Math.max(1, lines.length), 6);
  const widthBased = (width - gutterWidth - 8) / (maxLineLength * 0.6);
  const heightBased = (height - 30) / (desiredLines * 1.35);
  const codeFont = Math.max(17, Math.min(48, Math.floor(Math.min(widthBased, heightBased))));
  ctx.font = `${codeFont}px "IBM Plex Mono", monospace`;
  const charWidth = ctx.measureText('M').width;
  const lineHeight = codeFont + 9;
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

  const maxChars = Math.floor((width - (chrome ? gutterWidth : 0) - 8) / charWidth);
  const visibleCount = Math.max(
    1,
    Math.min(lines.length, Math.floor((height - 10 - codeFont) / lineHeight)),
  );
  const startLine = Math.max(
    0,
    Math.min(lines.length - visibleCount, activeLine - Math.floor(visibleCount / 2)),
  );
  const visible = lines.slice(startLine, startLine + visibleCount);
  const blockHeight = visible.length * lineHeight;
  const firstBaseline = chrome
    ? y + 42
    : y + Math.max(codeFont + 6, (height - blockHeight) / 2 + codeFont);
  let lineStart = lines.slice(0, startLine).reduce((sum, line) => sum + line.length + 1, 0);

  visible.forEach((line, index) => {
    const lineNumber = startLine + index + 1;
    const drawY = firstBaseline + index * lineHeight;

    if (chrome) {
      ctx.fillStyle = colors.faint;
      ctx.font = `${Math.max(9, Math.min(12, codeFont - 8))}px "IBM Plex Mono", monospace`;
      ctx.fillText(String(lineNumber).padStart(2, ' '), x + 8, drawY);
    }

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

    const textWidth = text.length * charWidth;
    const textX = chrome
      ? x + gutterWidth
      : x + Math.max(4, (width - textWidth) / 2);
    ctx.font = `${codeFont}px "IBM Plex Mono", monospace`;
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
        roundRect(ctx, highlightX - 1, drawY - codeFont, highlightW + 2, codeFont + 5, 2);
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
  const output = step.output;
  if (!output) return;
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
  const blockHeight = Math.min(48, (height - 16) / Math.max(1, items.length));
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

function tapeWindow(
  cells: Record<string, unknown> | unknown[],
  pointer: number,
) {
  const count = 17;
  let start = Math.max(0, pointer - 8);
  if (Array.isArray(cells) && cells.length > count) {
    start = Math.min(start, cells.length - count);
  }
  return { start, count };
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
  const { start, count } = tapeWindow(cells, pointer);
  const cellWidth = (width - 16) / count;
  const cellHeight = Math.min(
    Math.min(110, Math.max(58, height * 0.68)),
    Math.max(64, cellWidth * 2),
  );
  const top = y + Math.max(30, (height - cellHeight) / 2 - 4);
  const centerX = (index: number) => x + 8 + (index + 0.5) * cellWidth;
  // Hex needs vertical room for value + hex + glyph chip; narrow/short
  // cells (vertical layout) drop it, mirroring the stage's responsive hide.
  const showHex = cellHeight >= 72;
  const addressFont = Math.max(8, Math.min(11, cellWidth * 0.24));
  const valueFont = Math.max(13, Math.min(26, cellHeight * 0.26));
  const smallFont = Math.max(8, Math.min(11, cellWidth * 0.26));

  for (let index = 0; index < count; index += 1) {
    const address = start + index;
    const rawValue = Array.isArray(cells) ? cells[address] : cells[address];
    const numericValue = Number(rawValue ?? 0);
    const hasNumericValue = Number.isFinite(numericValue);
    const active = address === pointer;
    const cx = centerX(index);
    const cellX = cx - cellWidth / 2 + 1;
    const cellW = cellWidth - 3;

    roundRect(ctx, cellX, top, cellW, cellHeight, 2);
    ctx.fillStyle = active ? colors.signal : colors.panel;
    ctx.fill();
    ctx.strokeStyle = active ? colors.signal : colors.line;
    ctx.stroke();

    ctx.textAlign = 'center';
    // Address index, top center.
    ctx.fillStyle = active ? colors.panel : colors.faint;
    ctx.font = `${addressFont}px "IBM Plex Mono", monospace`;
    ctx.fillText(String(address), cx, top + 12);

    // Cell value, big and centered (faint when zero, like the stage).
    ctx.fillStyle = active
      ? colors.panel
      : numericValue === 0
        ? colors.faint
        : colors.ink;
    ctx.font = `600 ${valueFont}px "IBM Plex Mono", monospace`;
    ctx.fillText(
      String(rawValue ?? 0).slice(0, 4),
      cx,
      top + cellHeight * 0.52,
    );

    // Hex reading under the value (dropped on short cells, like the
    // stage dropping it on narrow viewports).
    if (showHex && hasNumericValue) {
      ctx.fillStyle = active ? colors.panel : colors.faint;
      ctx.font = `${smallFont}px "IBM Plex Mono", monospace`;
      ctx.fillText(formatHex(numericValue), cx, top + cellHeight - 24);
    }

    // ASCII glyph chip at the bottom of the cell.
    const glyph = hasNumericValue
      ? formatCellAscii(numericValue)
      : typeof rawValue === 'string' && rawValue.length === 1
        ? rawValue
        : '·';
    ctx.font = `${smallFont}px "IBM Plex Mono", monospace`;
    const chipW = Math.max(16, ctx.measureText(glyph).width + 8);
    const chipH = 16;
    const chipX = cx - chipW / 2;
    const chipY = top + cellHeight - chipH - 2;
    roundRect(ctx, chipX, chipY, chipW, chipH, 2);
    if (active) {
      ctx.save();
      ctx.globalAlpha = 0.4;
      ctx.strokeStyle = colors.panel;
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.strokeStyle = colors.line;
      ctx.stroke();
    }
    ctx.fillStyle = active ? colors.panel : colors.soft;
    ctx.fillText(glyph, cx, chipY + chipH / 2 + smallFont * 0.38);
  }

  // Pointer marker above the active cell: "ptr" label, stem, triangle.
  const pointerX = centerX(pointer - start);
  ctx.textAlign = 'center';
  ctx.fillStyle = colors.signal;
  ctx.font = '600 9px "Instrument Sans", sans-serif';
  ctx.fillText('ptr', pointerX, top - 17);
  ctx.strokeStyle = colors.signal;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(pointerX, top - 14);
  ctx.lineTo(pointerX, top - 8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(pointerX - 5, top - 8);
  ctx.lineTo(pointerX + 5, top - 8);
  ctx.lineTo(pointerX, top - 2);
  ctx.closePath();
  ctx.fill();
  ctx.textAlign = 'left';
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
    ? registers.map((value, index) => {
        if (value && typeof value === 'object') {
          const record = value as Record<string, unknown>;
          const name =
            typeof record.abi === 'string'
              ? record.abi
              : typeof record.name === 'string'
                ? record.name
                : String(index);
          const shown = 'value' in record ? record.value : record;
          return [name, shown];
        }
        return [String(index), value];
      })
    : Object.entries(registers as Record<string, unknown>);
  const shown = entries.slice(0, 12);
  const cols = 3;
  const cellW = (width - 20) / cols;
  const cellH = Math.min(56, (height - 20) / Math.ceil(shown.length / cols));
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
  chrome = true,
) {
  const { x, y, w: width, h: height } = rect;
  if (chrome) drawBar(ctx, x, y, width, height, colors);

  let state = (step.machineState ?? {}) as Record<string, unknown>;
  if (
    typeof state.kind === 'string' &&
    state.state &&
    typeof state.state === 'object'
  ) {
    state = state.state as Record<string, unknown>;
  }

  const isTape = Boolean(state.cells && (state.pointer !== undefined || state.tape));
  if (isTape) {
    // Match the stage heading for tape machines.
    ctx.fillStyle = colors.soft;
    ctx.font = '10px "Instrument Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Memory tape', x + (chrome ? 10 : 8), y + (chrome ? 18 : 12));
    const pointer = Number(state.pointer ?? state.head ?? 0);
    const { start, count } = tapeWindow(
      state.cells as Record<string, unknown> | unknown[],
      pointer,
    );
    ctx.fillStyle = colors.faint;
    ctx.font = '9px "Instrument Sans", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(
      `window ${start} to ${start + count - 1}`,
      x + width - (chrome ? 10 : 8),
      y + (chrome ? 18 : 12),
    );
    ctx.textAlign = 'left';
    ctx.strokeStyle = colors.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + (chrome ? 10 : 8), y + (chrome ? 24 : 17));
    ctx.lineTo(x + width - (chrome ? 10 : 8), y + (chrome ? 24 : 17));
    ctx.stroke();
  } else {
    ctx.fillStyle = colors.ink;
    ctx.font = '600 11px "Instrument Sans", sans-serif';
    ctx.fillText('Machine', x + (chrome ? 10 : 0), y + (chrome ? 18 : 12));
  }
  const header = chrome ? 30 : 22;
  const outputH = includeOutput ? Math.min(90, Math.max(58, height * 0.22)) : 0;
  const visualY = y + header;
  const visualH = Math.max(70, height - header - outputH - (includeOutput ? 8 : 0));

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

function drawBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  colors: ThemeColors,
  flat = false,
) {
  if (flat) {
    // GIF's 256-color palette turns a full-frame gradient into visible
    // contour bands (and dithering it triples the file size). A flat
    // background keeps the palette for the content that matters.
    ctx.fillStyle = colors.bg;
    ctx.fillRect(0, 0, width, height);
  } else {
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, colors.bg);
    gradient.addColorStop(1, colors.panel);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }

  ctx.save();
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = colors.line;
  for (let x = 16; x < width; x += 24) {
    for (let y = 16; y < height; y += 24) {
      ctx.fillRect(x, y, 1, 1);
    }
  }
  ctx.restore();
}

function drawProgress(
  ctx: CanvasRenderingContext2D,
  index: number,
  total: number,
  width: number,
  height: number,
  colors: ThemeColors,
) {
  const ratio = total <= 1 ? 0 : index / (total - 1);
  ctx.fillStyle = colors.line;
  ctx.fillRect(0, height - 3, width, 3);
  ctx.fillStyle = colors.moss;
  ctx.fillRect(0, height - 3, width * Math.min(1, Math.max(0, ratio)), 3);
}

function drawBrand(
  ctx: CanvasRenderingContext2D,
  xOrRight: number,
  y: number,
  colors: ThemeColors,
  fontSize: number,
  align: 'left' | 'right' = 'right',
) {
  ctx.font = `700 ${fontSize}px "Instrument Sans", sans-serif`;
  const parts: Array<[string, string]> = [
    ['v', colors.ink],
    ['eso', colors.signal],
    ['lize', colors.ink],
  ];
  const total = parts.reduce((sum, [text]) => sum + ctx.measureText(text).width, 0);
  let x = align === 'right' ? xOrRight - total : xOrRight;
  for (const [text, color] of parts) {
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    x += ctx.measureText(text).width;
  }
}

function drawOutline(
  ctx: CanvasRenderingContext2D,
  rect: Rect,
  colors: ThemeColors,
  radius = 6,
) {
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, radius);
  ctx.strokeStyle = colors.line;
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawMetaInline(
  ctx: CanvasRenderingContext2D,
  languageName: string,
  variantName: string | null,
  index: number,
  total: number,
  rightX: number,
  y: number,
  colors: ThemeColors,
) {
  const label = variantName ? `${languageName} / ${variantName}` : languageName;
  const text = `${label}  |  Step ${index} / ${Math.max(0, total - 1)}`;
  ctx.textAlign = 'right';
  ctx.fillStyle = colors.soft;
  ctx.font = '10px "Instrument Sans", sans-serif';
  ctx.fillText(text.length > 86 ? `${text.slice(0, 86)}…` : text, rightX, y);
  ctx.textAlign = 'left';
}

function drawCenteredNarration(
  ctx: CanvasRenderingContext2D,
  step: ExecutionStep<unknown>,
  colors: ThemeColors,
  rect: Rect,
) {
  ctx.fillStyle = colors.soft;
  ctx.font = '10px "Instrument Sans", sans-serif';
  ctx.textAlign = 'center';
  const maxLines = rect.h >= 34 ? 2 : 1;
  const lines = wrapText(ctx, step.narration, rect.w, maxLines);
  const lineHeight = 13;
  const firstY = rect.y + (rect.h - lines.length * lineHeight) / 2 + 10;
  lines.forEach((line, lineIndex) => {
    ctx.fillText(line, rect.x + rect.w / 2, firstY + lineIndex * lineHeight);
  });
  ctx.textAlign = 'left';
}

function drawBigOutput(
  ctx: CanvasRenderingContext2D,
  step: ExecutionStep<unknown>,
  colors: ThemeColors,
  rect: Rect,
) {
  ctx.textAlign = 'left';
  ctx.fillStyle = colors.faint;
  ctx.font = '8px "Instrument Sans", sans-serif';
  ctx.fillText('Output', rect.x, rect.y + 9);

  const text = step.output;
  if (!text) return;

  // Center the output below the label so big multi-line output never
  // collides with it.
  const contentY = rect.y + 14;
  const contentH = rect.h - 14;
  let size = Math.min(34, Math.floor(contentH / 3));
  ctx.textAlign = 'center';
  let lines: string[] = [];
  while (size >= 14) {
    ctx.font = `600 ${size}px "IBM Plex Mono", monospace`;
    lines = wrapText(ctx, text, rect.w, 3);
    if (lines.every((line) => ctx.measureText(line).width <= rect.w)) break;
    size -= 2;
  }
  ctx.fillStyle = colors.ink;
  const totalHeight = lines.length * (size + 6);
  const firstY = contentY + (contentH - totalHeight) / 2 + size;
  lines.forEach((line, index) => {
    ctx.fillText(line, rect.x + rect.w / 2, firstY + index * (size + 6));
  });
  ctx.textAlign = 'left';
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
  flatBackdrop = false,
) {
  drawBackdrop(ctx, WIDTH, HEIGHT, colors, flatBackdrop);
  drawBrand(ctx, 24, 28, colors, 17, 'left');
  drawMetaInline(ctx, languageName, variantName, index, total, WIDTH - 24, 28, colors);

  const codeLines = code.split('\n').length;
  const codeHeight = codeLines > 3 ? 130 : 110;
  const codeBox: Rect = { x: 24, y: 42, w: 752, h: codeHeight };
  drawOutline(ctx, codeBox, colors);
  drawCodePane(
    ctx,
    step,
    code,
    colors,
    { x: codeBox.x + 12, y: codeBox.y + 8, w: codeBox.w - 24, h: codeBox.h - 16 },
    false,
  );

  const machineBox: Rect = {
    x: 24,
    y: codeBox.y + codeBox.h + 10,
    w: 752,
    h: 350 - (codeBox.y + codeBox.h + 10),
  };
  drawOutline(ctx, machineBox, colors);
  drawMachinePane(
    ctx,
    step,
    colors,
    {
      x: machineBox.x + 12,
      y: machineBox.y + 8,
      w: machineBox.w - 24,
      h: machineBox.h - 40,
    },
    false,
    false,
  );
  drawCenteredNarration(ctx, step, colors, {
    x: machineBox.x + 12,
    y: machineBox.y + machineBox.h - 30,
    w: machineBox.w - 24,
    h: 22,
  });

  const outputBox: Rect = { x: 24, y: 360, w: 752, h: 100 };
  drawOutline(ctx, outputBox, colors);
  drawBigOutput(ctx, step, colors, {
    x: outputBox.x + 16,
    y: outputBox.y + 10,
    w: outputBox.w - 32,
    h: outputBox.h - 20,
  });

  drawProgress(ctx, index, total, WIDTH, HEIGHT, colors);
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
  flatBackdrop = false,
) {
  drawBackdrop(ctx, VERTICAL_WIDTH, VERTICAL_HEIGHT, colors, flatBackdrop);
  drawBrand(ctx, 12, 26, colors, 15, 'left');
  drawMetaInline(
    ctx,
    languageName,
    variantName,
    index,
    total,
    VERTICAL_WIDTH - 12,
    26,
    colors,
  );

  const margin = 12;
  const boxW = VERTICAL_WIDTH - margin * 2;
  const codeLines = code.split('\n').length;
  const codeBox: Rect = {
    x: margin,
    y: 38,
    w: boxW,
    h: codeLines > 3 ? 210 : 190,
  };
  drawOutline(ctx, codeBox, colors);
  drawCodePane(
    ctx,
    step,
    code,
    colors,
    { x: codeBox.x + 12, y: codeBox.y + 8, w: codeBox.w - 24, h: codeBox.h - 16 },
    false,
  );

  const outputBox: Rect = { x: margin, y: VERTICAL_HEIGHT - 192, w: boxW, h: 180 };
  const machineBox: Rect = {
    x: margin,
    y: codeBox.y + codeBox.h + 10,
    w: boxW,
    h: outputBox.y - 10 - (codeBox.y + codeBox.h + 10),
  };
  drawOutline(ctx, machineBox, colors);
  drawMachinePane(
    ctx,
    step,
    colors,
    {
      x: machineBox.x + 12,
      y: machineBox.y + 8,
      w: machineBox.w - 24,
      h: machineBox.h - 54,
    },
    false,
    false,
  );
  drawCenteredNarration(ctx, step, colors, {
    x: machineBox.x + 12,
    y: machineBox.y + machineBox.h - 46,
    w: machineBox.w - 24,
    h: 38,
  });

  drawOutline(ctx, outputBox, colors);
  drawBigOutput(ctx, step, colors, {
    x: outputBox.x + 16,
    y: outputBox.y + 10,
    w: outputBox.w - 32,
    h: outputBox.h - 20,
  });

  drawProgress(ctx, index, total, VERTICAL_WIDTH, VERTICAL_HEIGHT, colors);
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
      meta.flatBackdrop ?? false,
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
      meta.flatBackdrop ?? false,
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

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2;
}

export function drawBlend(
  ctx: CanvasRenderingContext2D,
  from: HTMLCanvasElement,
  to: HTMLCanvasElement,
  t: number,
  width: number,
  height: number,
) {
  ctx.clearRect(0, 0, width, height);
  ctx.globalAlpha = 1;
  ctx.drawImage(from, 0, 0);
  ctx.globalAlpha = easeInOut(Math.min(1, Math.max(0, t)));
  ctx.drawImage(to, 0, 0);
  ctx.globalAlpha = 1;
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
  const width = layout === 'landscape' ? 1440 : 810;
  const height = layout === 'landscape' ? 810 : 1440;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.style.cssText = 'position:fixed;left:-10000px;top:0;';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;

  let previous = document.createElement('canvas');
  previous.width = width;
  previous.height = height;
  let previousCtx = previous.getContext('2d') as CanvasRenderingContext2D;
  let current = document.createElement('canvas');
  current.width = width;
  current.height = height;
  let currentCtx = current.getContext('2d') as CanvasRenderingContext2D;

  const meta = (index: number) => ({
    code,
    languageName,
    variantName,
    theme,
    layout,
    stepIndex: index,
    totalSteps: frames.length,
  });
  const wait = (ms: number) =>
    new Promise<void>((resolve) => window.setTimeout(resolve, ms));

  renderStepToCanvas(previous, previousCtx, frames[0], meta(0));
  ctx.drawImage(previous, 0, 0);

  const stream = canvas.captureStream(30);
  const candidates = [
    'video/mp4;codecs=avc1',
    'video/webm;codecs=vp9',
    'video/webm',
  ];
  const mimeType =
    candidates.find((candidate) => MediaRecorder.isTypeSupported(candidate)) ?? '';
  // Pin a healthy bitrate: MediaRecorder's default is often far too low for
  // sharp text at this resolution, which reads as blocky/pixelated frames.
  const recorder = new MediaRecorder(
    stream,
    mimeType
      ? { mimeType, videoBitsPerSecond: 12_000_000 }
      : { videoBitsPerSecond: 12_000_000 },
  );
  const chunks: Blob[] = [];
  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) chunks.push(event.data);
  };
  const stopped = new Promise<void>((resolve) => {
    recorder.onstop = () => resolve();
  });

  recorder.start(100);
  try {
    onProgress?.(1, frames.length);
    // Redraw + requestFrame each tick during static holds: captureStream
    // only emits a frame when the canvas is painted, so a plain sleep
    // records nothing and the hold collapses out of the video timeline.
    const videoTrack = stream.getVideoTracks()[0] as
      | CanvasCaptureMediaStreamTrack
      | undefined;
    const holdFor = async (ms: number, source: HTMLCanvasElement) => {
      const tickMs = 1000 / 30;
      const ticks = Math.max(1, Math.round(ms / tickMs));
      for (let tickIndex = 0; tickIndex < ticks; tickIndex += 1) {
        const drawStartedAt = performance.now();
        ctx.drawImage(source, 0, 0);
        videoTrack?.requestFrame?.();
        await wait(Math.max(0, tickMs - (performance.now() - drawStartedAt)));
      }
    };
    await holdFor(frameDelayMs, previous);

    for (let index = 1; index < frames.length; index += 1) {
      renderStepToCanvas(current, currentCtx, frames[index], meta(index));
      const tick = 1000 / 30;
      const tweenFrames = Math.max(1, Math.round(frameDelayMs / tick));
      for (let tween = 1; tween <= tweenFrames; tween += 1) {
        // Compensate for draw time so the interval between presented
        // frames stays at a steady tick instead of drifting with render
        // cost (which shows up as judder / apparently dropped frames).
        const drawStartedAt = performance.now();
        drawBlend(ctx, previous, current, tween / tweenFrames, width, height);
        await wait(Math.max(0, tick - (performance.now() - drawStartedAt)));
      }
      ctx.globalAlpha = 1;
      ctx.drawImage(current, 0, 0);
      [previous, current] = [current, previous];
      [previousCtx, currentCtx] = [currentCtx, previousCtx];
      onProgress?.(index + 1, frames.length);
    }

    // End pause: hold the finished frame ~1.2s before the loop cut, so
    // viewers register the ending instead of snapping back to the start.
    // (`previous` holds the final frame after the swap in the loop above.)
    await holdFor(1200, previous);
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
