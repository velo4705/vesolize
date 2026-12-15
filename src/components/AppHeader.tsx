import { Check, ChevronDown, Cpu, Info, Library, Moon, Share2, Sun } from 'lucide-react';
import { useState } from 'react';
import type { AnyLanguageCartridge, CodeExample } from '../types/cartridge';
import type { Theme } from '../hooks/useTheme';
import type { LanguageGroup } from '../cartridges';
import { cn } from '../utils/cn';
import { useDismissable } from '../hooks/useDismissable';

interface AppHeaderProps {
  cartridge: AnyLanguageCartridge;
  languageGroups: LanguageGroup[];
  activeExample: CodeExample | null;
  theme: Theme;
  onLanguageChange: (id: string) => void;
  onExampleChange: (id: string) => void;
  onToggleTheme: () => void;
  onInfo: () => void;
  onShare: () => void;
}

const groupBarClass: Record<string, string> = {
  esoteric: 'bg-signal',
  'low-level': 'bg-blueprint',
  story: 'bg-moss',
};

const groupTextClass: Record<string, string> = {
  esoteric: 'text-signal',
  'low-level': 'text-blueprint',
  story: 'text-moss',
};

function formatShare(share: number): string {
  return `${Math.round(share * 100)}%`;
}

type OpenMenu = 'language' | 'examples' | null;

const triggerClass =
  'flex items-center gap-2 rounded-[3px] border border-line bg-panel px-2.5 py-1.5 text-[13px] text-ink transition-colors hover:bg-board';

export function AppHeader({
  cartridge,
  languageGroups,
  activeExample,
  theme,
  onLanguageChange,
  onExampleChange,
  onToggleTheme,
  onInfo,
  onShare,
}: AppHeaderProps) {
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const menuRef = useDismissable<HTMLDivElement>(openMenu !== null, () => setOpenMenu(null));
  const visibleGroups = languageGroups.filter((group) => group.count > 0);
  const requiredGroups = languageGroups.filter((group) => group.requiredForMix);
  const mixMeetsTarget = requiredGroups.every((group) => group.meetsMinimum);

  return (
    <header className="relative z-30 flex shrink-0 flex-wrap items-center gap-3 border-b border-line bg-panel px-3 py-2.5 lg:px-4">
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="grid h-8 w-8 shrink-0 place-items-center border border-ink bg-ink text-sm font-semibold text-panel">
          v
        </div>
        <div className="min-w-0">
          <h1 className="truncate text-[19px] font-semibold leading-none tracking-[-0.03em] text-ink">
            v<span className="text-signal">ESO</span>lize
          </h1>
          <p className="mt-1 hidden text-[10px] leading-none text-ink-soft sm:block">
            code as a controller
          </p>
        </div>
      </div>

      <div ref={menuRef} className="ml-auto flex flex-wrap items-center justify-end gap-1.5">
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === 'language' ? null : 'language')}
            aria-haspopup="menu"
            aria-expanded={openMenu === 'language'}
            className={cn(triggerClass, openMenu === 'language' && 'border-ink bg-board')}
          >
            <Cpu className="h-3.5 w-3.5 shrink-0 text-ink-soft" />
            <span className="max-w-28 truncate">{cartridge.name}</span>
            <span className="hidden border-l border-line pl-2 font-mono text-[10px] text-ink-soft md:inline">
              {cartridge.dsaConceptTag}
            </span>
            <ChevronDown
              className={cn(
                'h-3.5 w-3.5 shrink-0 text-ink-soft transition-transform',
                openMenu === 'language' && 'rotate-180',
              )}
            />
          </button>

          {openMenu === 'language' && (
            <div className="animate-menu-in absolute left-0 top-[calc(100%+6px)] z-50 w-[min(88vw,21rem)] rounded-[3px] border border-line bg-panel p-1 shadow-[var(--shadow-popover)]">
              <div
                role="menu"
                aria-label="Languages"
                className="max-h-[min(62vh,30rem)] overflow-y-auto"
              >
                <div className="p-0.5">
                {visibleGroups.map((group, groupIndex) => (
                  <div
                    key={group.id}
                    role="group"
                    aria-label={group.label}
                    className={cn(groupIndex > 0 && 'mt-1 border-t border-line pt-1')}
                  >
                    <div className="flex items-center justify-between px-2.5 pb-1 pt-1.5 text-[10px] text-ink-soft">
                      <span className="font-medium text-ink">{group.label}</span>
                      <span>
                        {group.count} {group.count === 1 ? 'language' : 'languages'}
                      </span>
                    </div>

                    {group.languages.map((item) => {
                      const selected = item.id === cartridge.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            onLanguageChange(item.id);
                            setOpenMenu(null);
                          }}
                          className={cn(
                            'flex w-full flex-col gap-1 rounded-[2px] px-2.5 py-2 text-left transition-colors',
                            selected ? 'bg-board' : 'hover:bg-board',
                          )}
                        >
                          <span className="flex w-full items-center gap-2">
                            <span className="text-[13px] font-medium text-ink">{item.name}</span>
                            <span className="border-l border-line pl-2 font-mono text-[10px] text-ink-soft">
                              {item.dsaConceptTag}
                            </span>
                            {selected && <Check className="ml-auto h-3.5 w-3.5 text-signal" />}
                          </span>
                          <span className="line-clamp-1 text-[11px] text-ink-soft">
                            {item.summary}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ))}
                </div>
              </div>

              <div className="mt-1 border-t border-line px-2.5 py-2">
                <div className="flex items-center justify-between text-[10px] text-ink-soft">
                  <span>Catalog mix</span>
                  <span className={mixMeetsTarget ? 'text-moss' : 'text-signal'}>
                    {mixMeetsTarget ? '30% target met' : 'below 30% target'}
                  </span>
                </div>
                <div className="mt-1.5 flex h-1.5 overflow-hidden bg-line">
                  {visibleGroups.map((group) => (
                    <div
                      key={group.id}
                      className={cn('h-full', groupBarClass[group.id])}
                      style={{ width: `${group.share * 100}%` }}
                    />
                  ))}
                </div>
                <div className="mt-1 flex flex-wrap justify-between gap-x-3 gap-y-0.5 text-[10px]">
                  {visibleGroups.map((group) => (
                    <span key={group.id} className={groupTextClass[group.id]}>
                      {group.shortLabel} {formatShare(group.share)}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === 'examples' ? null : 'examples')}
            aria-haspopup="menu"
            aria-expanded={openMenu === 'examples'}
            className={cn(triggerClass, openMenu === 'examples' && 'border-ink bg-board')}
          >
            <Library className="h-3.5 w-3.5 shrink-0 text-ink-soft" />
            <span className="max-w-40 truncate">{activeExample?.title ?? 'Custom program'}</span>
            <ChevronDown
              className={cn(
                'h-3.5 w-3.5 shrink-0 text-ink-soft transition-transform',
                openMenu === 'examples' && 'rotate-180',
              )}
            />
          </button>

          {openMenu === 'examples' && (
            <div
              role="menu"
              className="animate-menu-in absolute right-0 top-[calc(100%+6px)] z-50 w-[min(88vw,23rem)] rounded-[3px] border border-line bg-panel p-1 shadow-[var(--shadow-popover)]"
            >
              {cartridge.examples.map((example, index) => {
                const selected = activeExample?.id === example.id;
                return (
                  <button
                    key={example.id}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onExampleChange(example.id);
                      setOpenMenu(null);
                    }}
                    className={cn(
                      'flex w-full flex-col gap-0.5 rounded-[2px] px-2.5 py-2 text-left transition-colors',
                      selected ? 'bg-board' : 'hover:bg-board',
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <span className="font-mono text-[10px] text-ink-faint">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="text-[13px] font-medium text-ink">{example.title}</span>
                      {selected && <Check className="ml-auto h-3.5 w-3.5 text-signal" />}
                    </span>
                    <span className="line-clamp-1 pl-6 text-[11px] text-ink-soft">
                      {example.description}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-keyshortcuts="T"
          title={`${theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} (T)`}
          className="flex h-8 w-8 items-center justify-center rounded-[3px] border border-line bg-panel text-ink-soft transition-colors hover:bg-board hover:text-ink"
        >
          {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
        </button>

        <button
          type="button"
          onClick={() => {
            setOpenMenu(null);
            onInfo();
          }}
          aria-label="Open info"
          aria-keyshortcuts="?"
          title="Open info (?)"
          className="flex h-8 w-8 items-center justify-center rounded-[3px] border border-line bg-panel text-ink-soft transition-colors hover:bg-board hover:text-ink"
        >
          <Info className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={() => {
            setOpenMenu(null);
            onShare();
          }}
          aria-label="Share program"
          className="flex items-center gap-1.5 rounded-[3px] border border-ink bg-transparent px-2.5 py-1.5 text-[13px] font-medium text-ink transition-colors hover:bg-ink hover:text-panel"
        >
          <Share2 className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Share</span>
        </button>
      </div>
    </header>
  );
}
