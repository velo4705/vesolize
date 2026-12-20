import {
  Check,
  ChevronDown,
  Cpu,
  Dices,
  Info,
  Library,
  Moon,
  Share2,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useState } from 'react';
import type {
  CartridgeMetadata,
  CodeExample,
  SubCartridgeMetadata,
} from '../types/cartridge';
import type { Theme } from '../hooks/useTheme';
import { cn } from '../utils/cn';
import { useDismissable } from '../hooks/useDismissable';
import { CartridgeBrowser } from './CartridgeBrowser';
import { BrandMark } from './BrandMark';

interface AppHeaderProps {
  cartridge: CartridgeMetadata;
  cartridges: CartridgeMetadata[];
  activeSub: SubCartridgeMetadata | null;
  examples: CodeExample[];
  activeExample: CodeExample | null;
  theme: Theme;
  soundEnabled: boolean;
  onLanguageChange: (id: string) => void;
  onRandom: () => void;
  onSubChange: (id: string) => void;
  onExampleChange: (id: string) => void;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onInfo: () => void;
  onShare: () => void;
}

type OpenMenu = 'examples' | null;

const triggerClass =
  'flex items-center gap-2 rounded-[3px] border border-line bg-panel px-2.5 py-1.5 text-[13px] text-ink transition-colors hover:bg-board';

export function AppHeader({
  cartridge,
  cartridges,
  activeSub,
  examples,
  activeExample,
  theme,
  onLanguageChange,
  onRandom,
  onSubChange,
  onExampleChange,
  onToggleTheme,
  soundEnabled,
  onToggleSound,
  onInfo,
  onShare,
}: AppHeaderProps) {
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [browserOpen, setBrowserOpen] = useState(false);
  const menuRef = useDismissable<HTMLDivElement>(openMenu !== null, () => setOpenMenu(null));
  const subCartridges = cartridge.subCartridges ?? [];

  return (
    <header className="relative z-30 flex shrink-0 flex-wrap items-center gap-2 border-b border-line bg-panel px-3 py-2.5 lg:px-4">
      <div className="flex min-w-0 items-center gap-2.5">
        <BrandMark className="h-9 w-9 text-ink" />
        <div className="min-w-0">
          <h1 className="truncate text-[20px] font-semibold leading-none tracking-[-0.045em] text-ink">
            vesolize
          </h1>
          <p className="mt-1 hidden text-[10px] leading-none text-ink-soft sm:block">
            code as a controller
          </p>
        </div>
      </div>

      <div
        ref={menuRef}
        className="order-3 flex w-full min-w-0 items-center gap-1.5 sm:order-none sm:w-auto"
      >
        <button
          type="button"
          onClick={() => {
            setOpenMenu(null);
            setBrowserOpen(true);
          }}
          aria-haspopup="dialog"
          aria-expanded={browserOpen}
          className={cn(triggerClass, 'min-w-0 flex-1 sm:flex-none')}
        >
          <Cpu className="h-3.5 w-3.5 shrink-0 text-ink-soft" />
          <span className="max-w-28 truncate">{cartridge.name}</span>
          <span className="hidden border-l border-line pl-2 font-mono text-[10px] text-ink-soft md:inline">
            {cartridge.dsaConceptTag}
          </span>
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-ink-soft" />
        </button>

        {subCartridges.length > 0 && (
          <>
            <span className="shrink-0 text-[10px] text-ink-faint">/</span>
            <select
              value={activeSub?.id ?? subCartridges[0].id}
              onChange={(event) => {
                setOpenMenu(null);
                onSubChange(event.target.value);
              }}
              aria-label="Cartridge variant"
              className="h-[34px] w-24 min-w-0 shrink-0 rounded-[3px] border border-line bg-panel px-1 text-[10px] text-ink focus:border-signal focus:outline-none sm:h-auto sm:w-auto sm:max-w-44 sm:px-2 sm:text-[12px]"
            >
              {subCartridges.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name}
                  {sub.badge ? ` (${sub.badge})` : ''}
                </option>
              ))}
            </select>
          </>
        )}

        <div className="relative min-w-0 flex-1 sm:flex-none">
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === 'examples' ? null : 'examples')}
            aria-haspopup="menu"
            aria-expanded={openMenu === 'examples'}
            className={cn(triggerClass, 'w-full', openMenu === 'examples' && 'border-ink bg-board')}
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
              {examples.map((example, index) => {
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
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <button
          type="button"
          onClick={onRandom}
          aria-label="Open a random cartridge"
          title="Surprise me (random cartridge)"
          className="flex h-8 w-8 items-center justify-center rounded-[3px] border border-line bg-panel text-ink-soft transition-colors hover:bg-board hover:text-ink"
        >
          <Dices className="h-3.5 w-3.5" />
        </button>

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
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          aria-keyshortcuts="M"
          title={`${soundEnabled ? 'Mute sound effects' : 'Enable sound effects'} (M)`}
          className="flex h-8 w-8 items-center justify-center rounded-[3px] border border-line bg-panel text-ink-soft transition-colors hover:bg-board hover:text-ink"
        >
          {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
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

      <CartridgeBrowser
        open={browserOpen}
        cartridges={cartridges}
        currentId={cartridge.id}
        onSelect={(id) => {
          onLanguageChange(id);
          setBrowserOpen(false);
        }}
        onClose={() => setBrowserOpen(false)}
      />
    </header>
  );
}
