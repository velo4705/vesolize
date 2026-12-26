import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useFocusTrap } from '../hooks/useFocusTrap';

interface ShortcutsPopoverProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUTS: Array<[string, string]> = [
  ['Space', 'Play or pause'],
  ['←', 'Step back'],
  ['→', 'Step forward'],
  ['Shift+R', 'Reset to step 0'],
  ['Esc', 'Close menus and dialogs'],
  ['T', 'Switch theme'],
  ['M', 'Mute or unmute'],
  ['?', 'Open this cheat sheet'],
];

export function ShortcutsPopover({ open, onClose }: ShortcutsPopoverProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useFocusTrap(open, panelRef, closeRef);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70]">
      <div className="absolute inset-0 bg-ink/20" onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Keyboard shortcuts"
        tabIndex={-1}
        className="animate-menu-in absolute right-3 top-20 flex max-h-[80vh] w-[min(92vw,20rem)] flex-col border border-line bg-panel shadow-[var(--shadow-popover)] sm:right-5"
      >
        <div className="flex items-center gap-2 border-b border-line px-3 py-2">
          <span className="text-[12px] min-[1700px]:text-[14px] font-medium text-ink">Keyboard shortcuts</span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close keyboard shortcuts"
            className="ml-auto border border-line p-1 text-ink-soft hover:bg-board hover:text-ink"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          <div className="space-y-1.5">
            {SHORTCUTS.map(([key, action]) => (
              <div key={key} className="flex items-center gap-2 text-[13px] min-[1700px]:text-[15px] text-ink-soft">
                <kbd className="min-w-14 border border-line bg-paper px-1.5 py-0.5 text-center font-mono text-[12px] min-[1700px]:text-[14px] text-ink">
                  {key}
                </kbd>
                <span>{action}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 border-t border-line pt-2 text-[12px] min-[1700px]:text-[14px] leading-4 text-ink-faint">
            Shortcuts are ignored while typing in an editor or when a menu or dialog owns focus.
          </p>
        </div>
      </div>
    </div>
  );
}
