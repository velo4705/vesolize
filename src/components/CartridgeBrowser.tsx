import { Search, Star, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { getCategoryLabel } from '../cartridges/registry';
import { useFocusTrap } from '../hooks/useFocusTrap';
import type { CartridgeDifficulty, CartridgeMetadata } from '../types/cartridge';
import { cn } from '../utils/cn';

interface CartridgeBrowserProps {
  open: boolean;
  cartridges: CartridgeMetadata[];
  currentId: string;
  onSelect: (id: string) => void;
  onClose: () => void;
}

type BrowserTab = 'all' | 'esoteric' | 'low-level';
type SortMode = 'popular' | 'az' | 'difficulty';

const DIFFICULTY_ORDER: Record<CartridgeDifficulty, number> = {
  beginner: 0,
  intermediate: 1,
  'mind-bending': 2,
};

const DIFFICULTY_CLASS: Record<CartridgeDifficulty, string> = {
  beginner: 'border-moss bg-moss/10 text-moss shadow-[0_0_10px_-3px_currentColor]',
  intermediate: 'border-ochre bg-ochre/10 text-ochre shadow-[0_0_10px_-3px_currentColor]',
  'mind-bending': 'border-signal bg-signal-soft text-signal shadow-[0_0_10px_-3px_currentColor]',
};

export function CartridgeBrowser({
  open,
  cartridges,
  currentId,
  onSelect,
  onClose,
}: CartridgeBrowserProps) {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<BrowserTab>('all');
  const [sort, setSort] = useState<SortMode>('popular');
  const searchRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(open, dialogRef, searchRef);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  const esotericCount = cartridges.filter((item) => item.category === 'esoteric').length;
  const lowLevelCount = cartridges.filter((item) => item.category === 'low-level').length;
  const tabs: Array<{ id: BrowserTab; label: string; count: number }> = [
    { id: 'all', label: 'All', count: cartridges.length },
    { id: 'esoteric', label: 'Esolangs', count: esotericCount },
    { id: 'low-level', label: 'Low-level & systems', count: lowLevelCount },
  ];
  const needle = query.trim().toLowerCase();
  const filtered = cartridges.filter((item) => {
    const inTab = tab === 'all' || item.category === tab;
    if (!inTab) return false;
    if (!needle) return true;
    return [
      item.name,
      item.dsaConceptTag,
      item.summary,
      item.difficulty,
      ...(item.subCartridges ?? []).flatMap((sub) => [
        sub.name,
        sub.badge ?? '',
        sub.summary,
        sub.dsaTakeaway ?? '',
      ]),
    ]
      .join(' ')
      .toLowerCase()
      .includes(needle);
  });
  const sorted = [...filtered].sort((left, right) => {
    if (sort === 'az') return left.name.localeCompare(right.name);
    if (sort === 'difficulty') {
      return (
        DIFFICULTY_ORDER[left.difficulty] - DIFFICULTY_ORDER[right.difficulty] ||
        left.name.localeCompare(right.name)
      );
    }
    return (
      (left.featuredRank ?? 999) - (right.featuredRank ?? 999) ||
      left.name.localeCompare(right.name)
    );
  });

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-2 sm:p-5">
      <div className="absolute inset-0 bg-ink/45" onClick={onClose} aria-hidden="true" />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cartridge-browser-title"
        tabIndex={-1}
        className="animate-menu-in relative flex max-h-[90vh] w-full max-w-4xl flex-col border border-line bg-panel shadow-[var(--shadow-popover)]"
      >
        <header className="flex shrink-0 items-start gap-3 border-b border-line px-3 py-3 sm:px-4">
          <div className="min-w-0 flex-1">
            <h2 id="cartridge-browser-title" className="text-[15px] font-semibold text-ink">
              Cartridge browser
            </h2>
            <p className="mt-0.5 text-[12px] min-[1700px]:text-[14px] text-ink-soft">
              Search by language or computer-science concept.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cartridge browser"
            className="border border-line bg-panel p-1.5 text-ink-soft transition-colors hover:bg-board hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="shrink-0 border-b border-line px-3 py-2.5 sm:px-4">
          <label className="flex items-center gap-2 border border-line bg-paper px-2 py-1.5 focus-within:border-signal">
            <Search className="h-3.5 w-3.5 text-ink-faint" />
            <input
              ref={searchRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search cartridges or concepts..."
              className="min-w-0 flex-1 bg-transparent text-[clamp(14px,0.3vw+12px,16px)] text-ink placeholder:text-ink-faint focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="text-ink-faint hover:text-ink"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </label>

          <div className="mt-2 flex flex-wrap gap-1">
            {tabs.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                aria-pressed={tab === item.id}
                className={cn(
                  'border px-2 py-1 text-[12px] min-[1700px]:text-[14px] transition-colors',
                  tab === item.id
                    ? 'border-ink bg-board text-ink'
                    : 'border-line bg-panel text-ink-soft hover:bg-board hover:text-ink',
                )}
              >
                {item.label} ({item.count})
              </button>
            ))}

            <div className="ml-auto flex gap-1">
              {([
                ['popular', 'Popular'],
                ['az', 'A-Z'],
                ['difficulty', 'Difficulty'],
              ] as Array<[SortMode, string]>).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSort(id)}
                  aria-pressed={sort === id}
                  className={cn(
                    'border px-1.5 py-1 text-[11px] min-[1700px]:text-[13px] transition-colors',
                    sort === id
                      ? 'border-signal bg-signal-soft text-signal'
                      : 'border-line bg-panel text-ink-soft hover:bg-board hover:text-ink',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-2.5 sm:p-3">
          {sorted.length === 0 ? (
            <div className="flex min-h-[180px] items-center justify-center border border-dashed border-line px-4 text-center text-[13px] min-[1700px]:text-[15px] text-ink-faint">
              No cartridges match "{query}".
            </div>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {sorted.map((item) => {
                const selected = item.id === currentId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelect(item.id)}
                    className={cn(
                      'flex min-h-[128px] flex-col border p-2.5 text-left transition-colors',
                      selected
                        ? 'border-signal bg-signal-soft/35'
                        : 'border-line bg-paper hover:border-line-strong hover:bg-board',
                    )}
                  >
                    <span className="flex items-start gap-2">
                      <span className="min-w-0 flex-1 text-[clamp(13px,0.35vw+11px,16px)] font-medium text-ink">
                        {item.name}
                      </span>
                      <span
                        className={cn(
                          'shrink-0 border px-1 py-0.5 text-[8px]',
                          DIFFICULTY_CLASS[item.difficulty],
                        )}
                      >
                        {item.difficulty}
                      </span>
                    </span>
                    <span className="mt-1 flex items-center gap-2 text-[11px] min-[1700px]:text-[13px] text-ink-faint">
                      {getCategoryLabel(item.category)}
                      {(item.featuredRank ?? 999) <= 12 && (
                        <span className="inline-flex items-center gap-0.5 border border-ochre bg-ochre/10 px-1 py-0.5 text-[8px] text-ochre shadow-[0_0_8px_-3px_currentColor]">
                          <Star className="h-2 w-2" /> Featured
                        </span>
                      )}
                      {(item.subCartridges?.length ?? 0) > 0 && (
                        <span className="ml-auto border border-moss/40 bg-moss/5 px-1 py-0.5 text-[8px] text-moss shadow-[0_0_8px_-3px_currentColor]">
                          {item.subCartridges?.length} Variant
                          {(item.subCartridges?.length ?? 0) === 1 ? '' : 's'}
                        </span>
                      )}
                    </span>
                    <span className="mt-1 line-clamp-2 text-[clamp(12px,0.3vw+10px,14px)] leading-[1.5] text-ink-soft">
                      {item.dsaConceptTag}
                    </span>
                    <span className="mt-auto line-clamp-2 pt-2 text-[11px] min-[1700px]:text-[13px] leading-4 text-ink-faint">
                      {item.summary}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <footer className="flex shrink-0 items-center justify-between gap-2 border-t border-line px-3 py-2 text-[11px] min-[1700px]:text-[13px] text-ink-faint sm:px-4">
          <span>{sorted.length} shown</span>
          <span>Escape closes</span>
        </footer>
      </div>
    </div>
  );
}
