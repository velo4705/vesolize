import { useEffect, useState } from 'react';
import type { CustomEditorProps } from '../../types/cartridge';
import { cn } from '../../utils/cn';
import {
  BLACK_INDEX,
  PIET_COLORS,
  colorAt,
  emptyPietGrid,
  parsePietGrid,
  serializePietGrid,
  type PietGrid,
} from './colors';

export function PietEditor({ code, onChange }: CustomEditorProps) {
  const parsed = parsePietGrid(code);
  const grid: PietGrid = parsed.grid ?? emptyPietGrid();
  const [selectedColor, setSelectedColor] = useState(1);
  const [draftWidth, setDraftWidth] = useState(grid.width);
  const [draftHeight, setDraftHeight] = useState(grid.height);
  const [jsonOpen, setJsonOpen] = useState(false);
  const [jsonDraft, setJsonDraft] = useState(code);
  const [jsonError, setJsonError] = useState<string | null>(null);

  useEffect(() => {
    setDraftWidth(grid.width);
    setDraftHeight(grid.height);
  }, [grid.width, grid.height]);

  useEffect(() => {
    if (!jsonOpen) setJsonDraft(code);
  }, [code, jsonOpen]);

  const paint = (index: number) => {
    if (grid.pixels[index] === selectedColor) return;
    const pixels = [...grid.pixels];
    pixels[index] = selectedColor;
    onChange(serializePietGrid({ ...grid, pixels }));
  };

  const applySize = () => {
    const width = Math.max(1, Math.min(64, Math.round(draftWidth) || 1));
    const height = Math.max(1, Math.min(64, Math.round(draftHeight) || 1));
    const pixels = Array<number>(width * height).fill(BLACK_INDEX);

    for (let y = 0; y < Math.min(height, grid.height); y += 1) {
      for (let x = 0; x < Math.min(width, grid.width); x += 1) {
        pixels[y * width + x] = grid.pixels[y * grid.width + x];
      }
    }

    onChange(serializePietGrid({ width, height, pixels }));
  };

  const applyJson = () => {
    const next = parsePietGrid(jsonDraft);
    if (next.error || !next.grid) {
      setJsonError(next.error ?? 'Could not read the grid.');
      return;
    }
    setJsonError(null);
    onChange(serializePietGrid(next.grid));
  };

  return (
    <div className="h-full overflow-y-auto bg-paper p-2.5">
      <div className="flex items-center gap-2">
        <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Pixel palette</span>
        <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
          {grid.width} by {grid.height}
        </span>
      </div>

      <div className="mt-1.5 grid grid-cols-10 gap-1">
        {PIET_COLORS.map((color) => (
          <button
            key={color.index}
            type="button"
            onClick={() => setSelectedColor(color.index)}
            title={`${color.name} (${color.index})`}
            aria-label={color.name}
            aria-pressed={selectedColor === color.index}
            className={cn(
              'h-5 w-full border border-ink/20 transition-transform hover:scale-105',
              selectedColor === color.index && 'outline outline-2 outline-offset-1 outline-signal',
            )}
            style={{ backgroundColor: color.hex }}
          />
        ))}
      </div>

      <div className="mt-2 flex flex-wrap items-end gap-1.5 border-y border-line py-2">
        <label className="text-[12px] min-[1700px]:text-[14px] text-ink-soft">
          width
          <input
            type="number"
            min={1}
            max={64}
            value={draftWidth}
            onChange={(event) => setDraftWidth(Number(event.target.value))}
            className="ml-1 w-12 border border-line bg-panel px-1 py-0.5 font-mono text-[12px] min-[1700px]:text-[14px] text-ink focus:border-signal focus:outline-none"
          />
        </label>
        <label className="text-[12px] min-[1700px]:text-[14px] text-ink-soft">
          height
          <input
            type="number"
            min={1}
            max={64}
            value={draftHeight}
            onChange={(event) => setDraftHeight(Number(event.target.value))}
            className="ml-1 w-12 border border-line bg-panel px-1 py-0.5 font-mono text-[12px] min-[1700px]:text-[14px] text-ink focus:border-signal focus:outline-none"
          />
        </label>
        <button
          type="button"
          onClick={applySize}
          className="border border-line bg-panel px-1.5 py-0.5 text-[12px] min-[1700px]:text-[14px] text-ink-soft hover:bg-board hover:text-ink"
        >
          resize
        </button>
        <button
          type="button"
          onClick={() => {
            setJsonDraft(code);
            setJsonOpen((open) => !open);
            setJsonError(null);
          }}
          className="ml-auto border border-line bg-panel px-1.5 py-0.5 text-[12px] min-[1700px]:text-[14px] text-ink-soft hover:bg-board hover:text-ink"
        >
          {jsonOpen ? 'hide grid text' : 'grid text'}
        </button>
      </div>

      {jsonOpen && (
        <div className="mt-2">
          <textarea
            value={jsonDraft}
            onChange={(event) => setJsonDraft(event.target.value)}
            rows={4}
            spellCheck={false}
            className="w-full resize-y border border-line bg-panel px-2 py-1.5 font-mono text-[12px] min-[1700px]:text-[14px] text-ink focus:border-signal focus:outline-none"
            placeholder="Paste JSON or a numeric grid."
          />
          <div className="mt-1 flex items-center gap-1.5">
            <button
              type="button"
              onClick={applyJson}
              className="border border-line bg-panel px-1.5 py-0.5 text-[12px] min-[1700px]:text-[14px] text-ink-soft hover:bg-board hover:text-ink"
            >
              apply grid
            </button>
            <button
              type="button"
              onClick={() => setJsonDraft(serializePietGrid(grid))}
              className="border border-line bg-panel px-1.5 py-0.5 text-[12px] min-[1700px]:text-[14px] text-ink-soft hover:bg-board hover:text-ink"
            >
              copy current
            </button>
            {jsonError && <span className="text-[12px] min-[1700px]:text-[14px] text-signal">{jsonError}</span>}
          </div>
        </div>
      )}

      {parsed.error && (
        <div className="mt-2 border border-signal/40 bg-signal-soft/50 px-2 py-1.5 text-[12px] min-[1700px]:text-[14px] text-signal">
          {parsed.error}
        </div>
      )}

      <div className="mt-2 border border-line bg-board p-2">
        <div className="overflow-auto">
          <div
            className="grid w-max gap-px"
            style={{ gridTemplateColumns: `repeat(${grid.width}, 20px)` }}
          >
            {grid.pixels.map((value, index) => {
              const x = index % grid.width;
              const y = Math.floor(index / grid.width);
              const color = colorAt(value);
              return (
                <button
                  key={`${x}-${y}-${value}`}
                  type="button"
                  onPointerDown={() => paint(index)}
                  onPointerEnter={(event) => {
                    if (event.buttons === 1) paint(index);
                  }}
                  className="h-5 w-5 border border-ink/15 hover:ring-1 hover:ring-signal"
                  style={{ backgroundColor: color.hex }}
                  title={`${x}, ${y}: ${color.name}`}
                  aria-label={`Pixel ${x}, ${y}, ${color.name}`}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
