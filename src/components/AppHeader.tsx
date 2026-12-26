import {
  Check,
  ChevronDown,
  Cpu,
  Dices,
  Info,
  Library,
  Moon,
  MoreHorizontal,
  Settings,
  Share2,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useRef, useState } from 'react';
import type {
  CartridgeMetadata,
  CodeExample,
  SubCartridgeMetadata,
} from '../types/cartridge';
import type { Theme } from '../hooks/useTheme';
import { cn } from '../utils/cn';
import { useDismissable } from '../hooks/useDismissable';
import { useFocusTrap } from '../hooks/useFocusTrap';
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
  colorblind: boolean;
  reducedMotion: boolean;
  maxSteps: number;
  onLanguageChange: (id: string) => void;
  onRandom: () => void;
  onSubChange: (id: string) => void;
  onExampleChange: (id: string) => void;
  onThemeChange: (theme: Theme) => void;
  onToggleColorblind: () => void;
  onToggleReducedMotion: () => void;
  onMaxStepsChange: (steps: number) => void;
  onToggleSound: () => void;
  onInfo: () => void;
  onShare: () => void;
  onExportTrace: () => void;
  onExportJson: () => void;
  onImportJson: (text: string) => void;
  onCopyEmbed: () => void;
  onExportGif: () => void;
  shareUrlLength: number;
  offlineOnline: boolean;
  offlineReady: boolean;
  offlineSyncing: boolean;
  onResyncOffline: () => void;
}

type OpenMenu = 'examples' | null;

function GithubMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1.1-.8.1-.8.1-.8 1.2.1 1.9 1.3 1.9 1.3 1.1 1.9 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3" />
    </svg>
  );
}

const triggerClass =
  'flex items-center gap-2 rounded-[3px] border border-line bg-panel px-2.5 py-2 text-[13px] min-[1700px]:text-[15px] text-ink transition-colors hover:bg-board';

export function AppHeader({
  cartridge,
  cartridges,
  activeSub,
  examples,
  activeExample,
  theme,
  colorblind,
  reducedMotion,
  onLanguageChange,
  onRandom,
  onSubChange,
  onExampleChange,
  onThemeChange,
  onToggleColorblind,
  onToggleReducedMotion,
  maxSteps,
  onMaxStepsChange,
  soundEnabled,
  onToggleSound,
  onInfo,
  onShare,
  onExportTrace,
  onExportJson,
  onImportJson,
  onCopyEmbed,
  onExportGif,
  shareUrlLength,
  offlineOnline,
  offlineReady,
  offlineSyncing,
  onResyncOffline,
}: AppHeaderProps) {
  const importRef = useRef<HTMLInputElement>(null);
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [browserOpen, setBrowserOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const mobileCloseRef = useRef<HTMLButtonElement>(null);
  useFocusTrap(mobileMenuOpen, mobileMenuRef, mobileCloseRef);
  const menuRef = useDismissable<HTMLDivElement>(openMenu !== null, () => setOpenMenu(null));
  const settingsRef = useDismissable<HTMLDivElement>(settingsOpen, () => setSettingsOpen(false));
  const shareRef = useDismissable<HTMLDivElement>(shareOpen, () => setShareOpen(false));
  const subCartridges = cartridge.subCartridges ?? [];

  return (
    <header className="relative z-50 flex shrink-0 flex-wrap items-center gap-2 border-b border-line bg-panel px-3 py-2.5 lg:px-4">
      <div className="flex min-w-0 items-center gap-2.5">
        <BrandMark className="h-9 w-9 text-ink" />
        <div className="min-w-0">
          <h1 className="truncate text-[20px] font-semibold leading-none tracking-[-0.045em] text-ink">
            vesolize
          </h1>
          <p className="mt-1 hidden text-[12px] min-[1700px]:text-[14px] leading-none text-ink-soft sm:block">
            code as a controller
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setBrowserOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={browserOpen}
        className={cn(triggerClass, 'min-w-0 flex-1 sm:hidden')}
      >
        <Cpu className="h-3.5 w-3.5 shrink-0 text-ink-soft" />
        <span className="min-w-0 flex-1 truncate text-left">{cartridge.name}</span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-ink-soft" />
      </button>

      <div
        ref={menuRef}
        className="order-3 flex w-full min-w-0 items-center gap-1.5 max-sm:hidden sm:order-none sm:w-auto"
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
          <span className="hidden border-l border-line pl-2 font-mono text-[12px] min-[1700px]:text-[14px] text-ink-soft md:inline">
            {cartridge.dsaConceptTag}
          </span>
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-ink-soft" />
        </button>

        {subCartridges.length > 0 && (
          <>
            <span className="shrink-0 text-[12px] min-[1700px]:text-[14px] text-ink-faint">/</span>
            <select
              value={activeSub?.id ?? subCartridges[0].id}
              onChange={(event) => {
                setOpenMenu(null);
                onSubChange(event.target.value);
              }}
              aria-label="Cartridge variant"
              title={activeSub?.badge ? `${activeSub.name}: ${activeSub.badge}` : activeSub?.name}
              className="h-10 w-auto min-w-[8.5rem] max-w-[11rem] shrink-0 rounded-[3px] border border-line bg-panel px-2 text-[13px] min-[1700px]:text-[15px] text-ink focus:border-signal focus:outline-none sm:min-w-[10rem] sm:text-[12px]"
            >
              {subCartridges.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name}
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
                      <span className="font-mono text-[12px] min-[1700px]:text-[14px] text-ink-faint">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">{example.title}</span>
                      {selected && <Check className="ml-auto h-3.5 w-3.5 text-signal" />}
                    </span>
                    <span className="line-clamp-1 pl-6 text-[13px] min-[1700px]:text-[15px] text-ink-soft">
                      {example.description}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="ml-auto flex flex-wrap items-center justify-end gap-1.5">
        <button
          type="button"
          onClick={onRandom}
          aria-label="Open a random cartridge"
          title="Surprise me (random cartridge)"
          className="flex h-10 w-10 items-center justify-center rounded-[3px] border border-line bg-panel text-ink-soft transition-colors hover:bg-board hover:text-ink max-sm:hidden"
        >
          <Dices className="h-3.5 w-3.5" />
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
          className="flex h-10 w-10 items-center justify-center rounded-[3px] border border-line bg-panel text-ink-soft transition-colors hover:bg-board hover:text-ink max-sm:hidden"
        >
          <Info className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          aria-keyshortcuts="M"
          title={`${soundEnabled ? 'Mute sound effects' : 'Enable sound effects'} (M)`}
          className="flex h-10 w-10 items-center justify-center rounded-[3px] border border-line bg-panel text-ink-soft transition-colors hover:bg-board hover:text-ink max-sm:hidden"
        >
          {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
        </button>

        <div className="relative" ref={settingsRef}>
          <button
            type="button"
            onClick={() => setSettingsOpen((open) => !open)}
            aria-haspopup="dialog"
            aria-expanded={settingsOpen}
            aria-label="Theme and accessibility settings"
            title="Theme and accessibility settings"
            className="flex h-10 w-10 items-center justify-center rounded-[3px] border border-line bg-panel text-ink-soft transition-colors hover:bg-board hover:text-ink max-sm:hidden"
          >
            <Settings className="h-3.5 w-3.5" />
          </button>

          {settingsOpen && (
            <div
              role="dialog"
              aria-label="Theme and accessibility settings"
              className="animate-menu-in absolute right-0 top-[calc(100%+6px)] z-50 w-72 border border-line bg-panel p-2.5 shadow-[var(--shadow-popover)]"
            >
              <div className="text-[12px] min-[1700px]:text-[14px] font-medium text-ink-soft">Theme</div>
              <div className="mt-1 grid grid-cols-2 gap-1">
                <button
                  type="button"
                  onClick={() => onThemeChange('light')}
                  aria-pressed={theme === 'light'}
                  className={cn(
                    'flex items-center justify-center gap-1 border px-1.5 py-1.5 text-[11px] min-[1700px]:text-[13px]',
                    theme === 'light'
                      ? 'border-ink bg-board text-ink'
                      : 'border-line bg-paper text-ink-soft',
                  )}
                >
                  <Sun className="h-3 w-3" /> Light Whiteboard
                </button>
                <button
                  type="button"
                  onClick={() => onThemeChange('dark')}
                  aria-pressed={theme === 'dark'}
                  className={cn(
                    'flex items-center justify-center gap-1 border px-1.5 py-1.5 text-[11px] min-[1700px]:text-[13px]',
                    theme === 'dark'
                      ? 'border-ink bg-board text-ink'
                      : 'border-line bg-paper text-ink-soft',
                  )}
                >
                  <Moon className="h-3 w-3" /> Dark Hardware
                </button>
              </div>

              <div className="mt-3 border-t border-line pt-2">
                <button
                  type="button"
                  role="switch"
                  aria-checked={colorblind}
                  onClick={onToggleColorblind}
                  className="flex w-full items-center justify-between gap-2 whitespace-nowrap border border-line bg-paper px-2 py-1.5 text-[12px] min-[1700px]:text-[14px] text-ink"
                >
                  <span>Colorblind / contrast</span>
                  <span
                    className={cn(
                      'border px-1 py-0.5 text-[8px]',
                      colorblind ? 'border-moss text-moss' : 'border-line text-ink-faint',
                    )}
                  >
                    {colorblind ? 'ON' : 'OFF'}
                  </span>
                </button>

                <button
                  type="button"
                  role="switch"
                  aria-checked={reducedMotion}
                  onClick={onToggleReducedMotion}
                  className="mt-1 flex w-full items-center justify-between gap-2 border border-line bg-paper px-2 py-1.5 text-[12px] min-[1700px]:text-[14px] text-ink"
                >
                  <span>Reduced motion</span>
                  <span
                    className={cn(
                      'border px-1 py-0.5 text-[8px]',
                      reducedMotion ? 'border-moss text-moss' : 'border-line text-ink-faint',
                    )}
                  >
                    {reducedMotion ? 'ON' : 'OFF'}
                  </span>
                </button>
              </div>

              <div className="mt-3 border-t border-line pt-2">
                <div className="flex items-center justify-between text-[12px] min-[1700px]:text-[14px] text-ink-soft">
                  <span>Max steps</span>
                  <span className="font-mono text-ink">{maxSteps.toLocaleString()}</span>
                </div>
                <div className="mt-1 grid grid-cols-3 gap-1">
                  {[5000, 25000, 100000].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => onMaxStepsChange(value)}
                      aria-pressed={maxSteps === value}
                      className={cn(
                        'border px-1 py-1 text-[8px]',
                        maxSteps === value
                          ? 'border-ink bg-board text-ink'
                          : 'border-line bg-paper text-ink-soft',
                      )}
                    >
                      {value.toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-3 border-t border-line pt-2">
                <div className="flex items-center gap-1 text-[11px] min-[1700px]:text-[13px]">
                  <span
                    className={cn(
                      'border px-1 py-0.5',
                      offlineReady
                        ? 'border-moss text-moss'
                        : 'border-ochre text-ochre',
                    )}
                  >
                    {offlineReady ? 'Offline Ready: All 60 Machines Cached' : 'Offline cache pending'}
                  </span>
                  <span className="ml-auto text-ink-faint">
                    {offlineOnline ? 'online' : 'offline'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onResyncOffline}
                  disabled={offlineSyncing}
                  className="mt-1 w-full border border-line bg-paper px-1.5 py-1 text-[11px] min-[1700px]:text-[13px] text-ink-soft hover:bg-board hover:text-ink disabled:opacity-40"
                >
                  {offlineSyncing ? 'Re-syncing…' : 'Re-sync Offline Cache'}
                </button>
              </div>
            </div>
          )}
        </div>

        <a
          href="https://github.com/velo4705/vesolize"
          target="_blank"
          rel="noreferrer"
          aria-label="Open the vesolize GitHub repository"
          title="Open the vesolize GitHub repository"
          className="flex h-10 w-10 items-center justify-center rounded-[3px] border border-line bg-panel text-ink-soft transition-colors hover:bg-board hover:text-ink max-sm:hidden"
        >
          <GithubMark className="h-3.5 w-3.5" />
        </a>

        <div className="relative" ref={shareRef}>
          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              setShareOpen((open) => !open);
            }}
            aria-haspopup="menu"
            aria-expanded={shareOpen}
            aria-label="Share and export"
            title="Share and export"
            className="flex h-10 items-center gap-1.5 rounded-[3px] border border-ink bg-transparent px-3 text-[13px] min-[1700px]:text-[15px] font-medium text-ink transition-colors hover:bg-ink hover:text-panel"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Share</span>
          </button>

          {shareOpen && (
            <div
              role="menu"
              className="animate-menu-in absolute right-0 top-[calc(100%+6px)] z-50 w-64 border border-line bg-panel p-1 shadow-[var(--shadow-popover)]"
            >
              {shareUrlLength > 2000 && (
                <div className="mb-1 border border-ochre/50 bg-ochre/10 px-2 py-1.5 text-[11px] min-[1700px]:text-[13px] leading-4 text-ochre">
                  This link is {shareUrlLength.toLocaleString()} characters. A long snippet may be
                  better as a `.vesolize.json` file or a public Gist.
                </div>
              )}
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setShareOpen(false);
                  onShare();
                }}
                className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-[13px] min-[1700px]:text-[15px] text-ink-soft hover:bg-board hover:text-ink"
              >
                <Share2 className="h-3.5 w-3.5" /> Copy share link
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setShareOpen(false);
                  onCopyEmbed();
                }}
                className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-[13px] min-[1700px]:text-[15px] text-ink-soft hover:bg-board hover:text-ink"
              >
                Copy iframe Embed
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setShareOpen(false);
                  onExportTrace();
                }}
                className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-[13px] min-[1700px]:text-[15px] text-ink-soft hover:bg-board hover:text-ink"
              >
                Export trace (.md)
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setShareOpen(false);
                  onExportGif();
                }}
                className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-[13px] min-[1700px]:text-[15px] text-ink-soft hover:bg-board hover:text-ink"
              >
                Export GIF / Video
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setShareOpen(false);
                  onExportJson();
                }}
                className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-[13px] min-[1700px]:text-[15px] text-ink-soft hover:bg-board hover:text-ink"
              >
                Download .vesolize.json
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => importRef.current?.click()}
                className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-[13px] min-[1700px]:text-[15px] text-ink-soft hover:bg-board hover:text-ink"
              >
                Import .vesolize.json
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  const id = window.prompt('Public GitHub Gist ID');
                  if (!id) return;
                  void fetch(`https://api.github.com/gists/${id}`)
                    .then((response) => response.json())
                    .then((data: { files?: Record<string, { content?: string }> }) => {
                      const content = Object.values(data.files ?? {})[0]?.content;
                      if (content) onImportJson(content);
                    })
                    .catch(() => undefined);
                }}
                className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-[13px] min-[1700px]:text-[15px] text-ink-soft hover:bg-board hover:text-ink"
              >
                Load Gist ID
              </button>
              <input
                ref={importRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  void file.text().then(onImportJson);
                  event.target.value = '';
                }}
              />
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open menu"
          className="flex h-10 w-10 items-center justify-center rounded-[3px] border border-line bg-panel text-ink-soft sm:hidden"
        >
          <MoreHorizontal className="h-4 w-4" />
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

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 sm:hidden">
          <div
            className="absolute inset-0 bg-ink/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div
            ref={mobileMenuRef}
            role="dialog"
            aria-modal="true"
            aria-label="Cartridge menu"
            tabIndex={-1}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setMobileMenuOpen(false);
            }}
            className="animate-menu-in absolute bottom-0 left-0 right-0 max-h-[88vh] overflow-y-auto border-t border-line bg-panel p-3 pb-[max(1rem,env(safe-area-inset-bottom))]"
          >
            <div className="flex items-center gap-2 border-b border-line pb-2">
              <span className="text-[12px] min-[1700px]:text-[14px] font-medium text-ink">Menu</span>
              <button
                ref={mobileCloseRef}
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="ml-auto border border-line p-1 text-ink-soft"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {subCartridges.length > 0 && (
              <div className="mt-2">
                <div className="text-[11px] min-[1700px]:text-[13px] text-ink-faint">Variant / dialect</div>
                <select
                  value={activeSub?.id ?? subCartridges[0].id}
                  onChange={(event) => {
                    onSubChange(event.target.value);
                    setMobileMenuOpen(false);
                  }}
                  aria-label="Cartridge variant"
                  className="mt-1 h-10 w-full border border-line bg-paper px-2 text-[12px] min-[1700px]:text-[14px] text-ink"
                >
                  {subCartridges.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="mt-3">
              <div className="text-[11px] min-[1700px]:text-[13px] text-ink-faint">Examples</div>
              <div className="mt-1 grid grid-cols-2 gap-1">
                {examples.slice(0, 8).map((example) => (
                  <button
                    key={example.id}
                    type="button"
                    onClick={() => {
                      onExampleChange(example.id);
                      setMobileMenuOpen(false);
                    }}
                    className={cn(
                      'border px-1.5 py-1.5 text-left text-[11px] min-[1700px]:text-[13px]',
                      activeExample?.id === example.id
                        ? 'border-signal bg-signal-soft text-signal'
                        : 'border-line bg-paper text-ink-soft',
                    )}
                  >
                    {example.title}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-1">
              <button
                type="button"
                onClick={() => {
                  onInfo();
                  setMobileMenuOpen(false);
                }}
                className="border border-line bg-paper px-1.5 py-2 text-[12px] min-[1700px]:text-[14px] text-ink-soft"
              >
                INFO Cheat Sheet
              </button>
              <button
                type="button"
                onClick={() => {
                  onRandom();
                  setMobileMenuOpen(false);
                }}
                className="border border-line bg-paper px-1.5 py-2 text-[12px] min-[1700px]:text-[14px] text-ink-soft"
              >
                Random Machine
              </button>
            </div>

            <div className="mt-3 border-t border-line pt-2">
              <div className="text-[11px] min-[1700px]:text-[13px] text-ink-faint">Accessibility / theme</div>
              <div className="mt-1 grid grid-cols-2 gap-1">
                <button
                  type="button"
                  onClick={() => onThemeChange('light')}
                  aria-pressed={theme === 'light'}
                  className={cn(
                    'border px-1.5 py-1.5 text-[11px] min-[1700px]:text-[13px]',
                    theme === 'light'
                      ? 'border-ink bg-board text-ink'
                      : 'border-line bg-paper text-ink-soft',
                  )}
                >
                  Light
                </button>
                <button
                  type="button"
                  onClick={() => onThemeChange('dark')}
                  aria-pressed={theme === 'dark'}
                  className={cn(
                    'border px-1.5 py-1.5 text-[11px] min-[1700px]:text-[13px]',
                    theme === 'dark'
                      ? 'border-ink bg-board text-ink'
                      : 'border-line bg-paper text-ink-soft',
                  )}
                >
                  Dark
                </button>
              </div>
              {[
                ['Colorblind / contrast', colorblind, onToggleColorblind],
                ['Reduced motion', reducedMotion, onToggleReducedMotion],
              ].map(([label, checked, toggle]) => (
                <button
                  key={label as string}
                  type="button"
                  role="switch"
                  aria-checked={checked as boolean}
                  onClick={toggle as () => void}
                  className="mt-1 flex w-full items-center justify-between border border-line bg-paper px-2 py-1.5 text-[11px] min-[1700px]:text-[13px] text-ink"
                >
                  <span>{label as string}</span>
                  <span className={(checked as boolean) ? 'text-moss' : 'text-ink-faint'}>
                    {(checked as boolean) ? 'ON' : 'OFF'}
                  </span>
                </button>
              ))}

              <div className="mt-2 border-t border-line pt-2">
                <div className="flex items-center justify-between text-[11px] min-[1700px]:text-[13px] text-ink-soft">
                  <span>Max steps</span>
                  <span className="font-mono text-ink">{maxSteps.toLocaleString()}</span>
                </div>
                <div className="mt-1 grid grid-cols-3 gap-1">
                  {[5000, 25000, 100000].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => onMaxStepsChange(value)}
                      aria-pressed={maxSteps === value}
                      className={cn(
                        'border px-1 py-1 text-[8px]',
                        maxSteps === value
                          ? 'border-ink bg-board text-ink'
                          : 'border-line bg-paper text-ink-soft',
                      )}
                    >
                      {value.toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-2 border-t border-line pt-2">
                <div className="flex items-center gap-1 text-[11px] min-[1700px]:text-[13px]">
                  <span
                    className={cn(
                      'border px-1 py-0.5',
                      offlineReady ? 'border-moss text-moss' : 'border-ochre text-ochre',
                    )}
                  >
                    {offlineReady ? 'Offline Ready' : 'Offline cache pending'}
                  </span>
                  <span className="ml-auto text-ink-faint">
                    {offlineOnline ? 'online' : 'offline'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onResyncOffline}
                  disabled={offlineSyncing}
                  className="mt-1 w-full border border-line bg-paper px-1.5 py-1 text-[11px] min-[1700px]:text-[13px] text-ink-soft disabled:opacity-40"
                >
                  {offlineSyncing ? 'Re-syncing…' : 'Re-sync Offline Cache'}
                </button>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-2 border-t border-line pt-2 text-[11px] min-[1700px]:text-[13px] text-ink-faint">
              <a
                href="https://github.com/velo4705/vesolize"
                target="_blank"
                rel="noreferrer"
                className="border border-line px-1.5 py-1 text-ink-soft"
              >
                GitHub
              </a>
              <button
                type="button"
                onClick={() => {
                  onToggleSound();
                  setMobileMenuOpen(false);
                }}
                className="border border-line px-1.5 py-1 text-ink-soft"
              >
                {soundEnabled ? 'Mute sound' : 'Enable sound'}
              </button>
              <span className="ml-auto">
                {offlineReady ? 'offline ready' : 'cache pending'}
              </span>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
