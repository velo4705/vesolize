export interface PietColor {
  index: number;
  hue: number;
  lightness: number;
  hex: string;
  name: string;
}

export interface PietGrid {
  width: number;
  height: number;
  pixels: number[];
}

export const WHITE_INDEX = 18;
export const BLACK_INDEX = 19;

const HUE_NAMES = ['red', 'yellow', 'green', 'cyan', 'blue', 'magenta'];
const LIGHTNESS_NAMES = ['light', 'normal', 'dark'];
const HEX_BY_LIGHTNESS = [
  ['#FFC0C0', '#FFFFC0', '#C0FFC0', '#C0FFFF', '#C0C0FF', '#FFC0FF'],
  ['#FF0000', '#FFFF00', '#00FF00', '#00FFFF', '#0000FF', '#FF00FF'],
  ['#C00000', '#C0C000', '#00C000', '#00C0C0', '#0000C0', '#C000C0'],
];

export const PIET_COLORS: PietColor[] = [
  ...LIGHTNESS_NAMES.flatMap((lightnessName, lightness) =>
    HUE_NAMES.map((hueName, hue) => ({
      index: hue * 3 + lightness,
      hue,
      lightness,
      hex: HEX_BY_LIGHTNESS[lightness][hue],
      name: `${lightnessName} ${hueName}`,
    })),
  ).sort((left, right) => left.index - right.index),
  { index: WHITE_INDEX, hue: -1, lightness: -1, hex: '#FFFFFF', name: 'white' },
  { index: BLACK_INDEX, hue: -1, lightness: -1, hex: '#000000', name: 'black' },
];

export function chroma(hue: number, lightness: number): number {
  return ((hue % 6) + 6) % 6 * 3 + (((lightness % 3) + 3) % 3);
}

export function colorAt(index: number): PietColor {
  return PIET_COLORS[index] ?? PIET_COLORS[BLACK_INDEX];
}

export function serializePietGrid(grid: PietGrid): string {
  return JSON.stringify({ width: grid.width, height: grid.height, pixels: grid.pixels });
}

export function emptyPietGrid(width = 10, height = 10, fill = BLACK_INDEX): PietGrid {
  return {
    width,
    height,
    pixels: Array<number>(width * height).fill(fill),
  };
}

export function parsePietGrid(code: string): { grid?: PietGrid; error?: string } {
  const trimmed = code.trim();
  if (!trimmed) return { error: 'The pixel grid is empty.' };

  try {
    const parsed: unknown = JSON.parse(trimmed);
    if (typeof parsed === 'object' && parsed !== null) {
      const record = parsed as Record<string, unknown>;
      const width = Number(record.width ?? record.w);
      const height = Number(record.height ?? record.h);
      const rawPixels = record.pixels ?? record.p;
      if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) {
        return { error: 'The grid needs a positive integer width and height.' };
      }
      if (width > 64 || height > 64) {
        return { error: 'The grid is limited to 64 by 64 pixels.' };
      }
      if (!Array.isArray(rawPixels) || rawPixels.length !== width * height) {
        return { error: `The pixels array must have ${width * height} entries.` };
      }
      const pixels = rawPixels.map((value) => Number(value));
      if (pixels.some((value) => !Number.isInteger(value) || value < 0 || value > BLACK_INDEX)) {
        return { error: 'Pixel values must be whole numbers from 0 to 19.' };
      }
      return { grid: { width, height, pixels } };
    }
  } catch {
    // Fall through to the plain text grid format.
  }

  const rows = trimmed
    .split('\n')
    .map((row) => row.trim())
    .filter(Boolean)
    .map((row) => row.split(/[\s,]+/).map((value) => Number(value)));

  if (rows.length === 0) return { error: 'No grid rows found.' };
  const width = rows[0].length;
  if (width === 0) return { error: 'The first row is empty.' };
  if (width > 64 || rows.length > 64) return { error: 'The grid is limited to 64 by 64 pixels.' };

  for (const row of rows) {
    if (row.length !== width) return { error: 'Every text grid row must have the same length.' };
    if (row.some((value) => !Number.isInteger(value) || value < 0 || value > BLACK_INDEX)) {
      return { error: 'Pixel values must be whole numbers from 0 to 19.' };
    }
  }

  return {
    grid: {
      width,
      height: rows.length,
      pixels: rows.flat(),
    },
  };
}
