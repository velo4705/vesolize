export function formatCellAscii(value: number): string {
  if (value === 0) return '·';
  if (value === 10) return '⏎';
  if (value === 9) return '⇥';
  if (value === 13) return '␍';
  if (value >= 32 && value <= 126) return String.fromCharCode(value);
  return '·';
}

export function formatHex(value: number): string {
  return `0x${value.toString(16).toUpperCase().padStart(2, '0')}`;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
