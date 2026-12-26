import { BookOpen, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { CartridgeMetadata } from '../types/cartridge';
import { getCategoryLabel } from '../cartridges/registry';
import { useFocusTrap } from '../hooks/useFocusTrap';

interface InfoDrawerProps {
  open: boolean;
  cartridge: CartridgeMetadata;
  onClose: () => void;
  onTrySnippet: (snippet: string, input?: string) => void;
}

export function InfoDrawer({ open, cartridge, onClose, onTrySnippet }: InfoDrawerProps) {
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useFocusTrap(open, panelRef, closeRef);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-ink/40"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="info-drawer-title"
        tabIndex={-1}
        className="animate-drawer-in absolute right-0 top-0 flex h-full w-full max-w-lg flex-col border-l border-line bg-panel shadow-[var(--shadow-drawer)]"
      >
        <header className="flex shrink-0 items-start gap-3 border-b border-line px-4 py-3.5">
          <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-ink-soft" />
          <div className="min-w-0 flex-1">
            <h2 id="info-drawer-title" className="text-[15px] font-semibold text-ink">
              {cartridge.name}
            </h2>
            <p className="mt-0.5 text-[12px] min-[1700px]:text-[14px] text-ink-soft">
              {getCategoryLabel(cartridge.category)}, {cartridge.dsaConceptTag}
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close info panel"
            className="rounded-[3px] border border-line bg-panel p-1.5 text-ink-soft transition-colors hover:bg-board hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <section className="border-b border-line px-4 py-4">
            <h3 className="text-[clamp(13px,0.3vw+11px,16px)] font-medium text-ink-soft">How it works</h3>
            <p className="mt-1.5 text-sm leading-6 text-ink">{cartridge.summary}</p>
          </section>

          <section className="border-b border-line px-4 py-4">
            <h3 className="text-[clamp(13px,0.3vw+11px,16px)] font-medium text-ink-soft">What it teaches</h3>
            <p className="mt-1.5 text-sm leading-6 text-ink">{cartridge.dsaTakeaway}</p>
          </section>

          {cartridge.concepts?.map((concept) => (
            <section key={concept.id} className="border-b border-line px-4 py-4">
              <h3 className="text-[clamp(13px,0.3vw+11px,16px)] font-medium text-ink">{concept.title}</h3>
              <p className="mt-1 text-[clamp(13px,0.4vw+11px,16px)] leading-[1.6] text-ink-soft">{concept.body}</p>

              {concept.table && (
                <div className="mt-2 max-h-64 overflow-auto border border-line">
                  <table className="w-full border-collapse text-left font-mono text-[12px] min-[1700px]:text-[14px]">
                    <thead className="sticky top-0 bg-panel">
                      <tr>
                        {concept.table.columns.map((column) => (
                          <th
                            key={column}
                            className="border-b border-line px-2 py-1.5 font-sans text-[12px] min-[1700px]:text-[14px] font-medium text-ink-soft"
                          >
                            {column}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {concept.table.rows.map((row, rowIndex) => (
                        <tr
                          key={`${concept.id}-${rowIndex}`}
                          className="border-b border-line last:border-b-0"
                        >
                          {row.map((cell, cellIndex) => (
                            <td
                              key={`${concept.id}-${rowIndex}-${cellIndex}`}
                              className="px-2 py-1 text-ink-soft"
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {concept.link && (
                <a
                  href={concept.link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-block text-[13px] min-[1700px]:text-[15px] text-signal underline decoration-line underline-offset-4 hover:decoration-signal"
                >
                  {concept.link.label}
                </a>
              )}
            </section>
          ))}

          <section className="px-4 py-4">
            <div className="flex items-end justify-between gap-3">
              <div>
                <h3 className="text-[clamp(13px,0.3vw+11px,16px)] font-medium text-ink">Commands</h3>
                <p className="mt-0.5 text-[13px] min-[1700px]:text-[15px] text-ink-soft">
                  Try it loads a runnable snippet into the controller.
                </p>
              </div>
              <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">
                {cartridge.cheatSheet.length} total
              </span>
            </div>

            <div className="mt-2 border-t border-line">
              {cartridge.cheatSheet.map((item) => (
                <div
                  key={`${item.command}-${item.label}`}
                  className="grid grid-cols-[minmax(3.5rem,auto)_1fr_auto] items-start gap-3 border-b border-line py-3"
                >
                  <code className="font-mono text-[13px] min-[1700px]:text-[15px] leading-5 text-blueprint">
                    {item.command}
                  </code>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-ink">{item.label}</p>
                    <p className="mt-0.5 text-[13px] min-[1700px]:text-[15px] leading-5 text-ink-soft">
                      {item.description}
                    </p>
                    <pre className="mt-1 overflow-x-auto font-mono text-[12px] min-[1700px]:text-[14px] text-ink-faint">
                      {item.displaySnippet ?? item.trySnippet}
                    </pre>
                    {item.tryInput !== undefined && (
                      <p className="mt-0.5 text-[12px] min-[1700px]:text-[14px] text-ink-faint">
                        input: <span className="font-mono">{item.tryInput}</span>
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onTrySnippet(item.trySnippet, item.tryInput)}
                    className="mt-0.5 text-[13px] min-[1700px]:text-[15px] text-ink-soft underline decoration-line underline-offset-4 transition-colors hover:text-signal hover:decoration-signal"
                  >
                    Try it
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section className="border-t border-line px-4 py-4">
            <h3 className="text-[clamp(13px,0.3vw+11px,16px)] font-medium text-ink">Keyboard shortcuts</h3>
            <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {[
                ['Space', 'Play or pause'],
                ['←', 'Step back'],
                ['→', 'Step forward'],
                ['Shift+R', 'Reset to step 0'],
                ['- / =', 'Speed down or up'],
                ['T', 'Switch theme'],
                ['M', 'Mute or unmute sound'],
                ['?', 'Open this panel'],
              ].map(([key, action]) => (
                <div key={key} className="flex items-center gap-2 text-[13px] min-[1700px]:text-[15px] text-ink-soft">
                  <kbd className="min-w-12 border border-line bg-paper px-1.5 py-0.5 text-center font-mono text-[12px] min-[1700px]:text-[14px] text-ink">
                    {key}
                  </kbd>
                  <span>{action}</span>
                </div>
              ))}
            </div>
            <p className="mt-2 text-[12px] min-[1700px]:text-[14px] leading-4 text-ink-faint">
              Shortcuts pause while you type, use a menu, or have this panel open.
            </p>
          </section>
        </div>
      </aside>
    </div>
  );
}
