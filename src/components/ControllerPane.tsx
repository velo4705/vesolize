import CodeMirror from '@uiw/react-codemirror';
import type { EditorView } from '@codemirror/view';
import { EditorView as EditorViewValue } from '@codemirror/view';
import { ChevronDown, Code2, Terminal } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { ComponentType } from 'react';
import type {
  CartridgeMetadata,
  CustomEditorProps,
  TokenSpan,
} from '../types/cartridge';
import { getCategoryLabel } from '../cartridges/registry';
import { cn } from '../utils/cn';
import {
  controllerExtensions,
  controllerTheme,
  setActiveSpan,
} from './editor/editorExtensions';

interface ControllerPaneProps {
  metadata: CartridgeMetadata;
  customEditor?: ComponentType<CustomEditorProps>;
  ready: boolean;
  code: string;
  stdin: string;
  activeSpan: TokenSpan | null;
  isPlaying: boolean;
  onCodeChange: (code: string) => void;
  onStdinChange: (input: string) => void;
}

export function ControllerPane({
  metadata,
  customEditor: CustomEditor,
  ready,
  code,
  stdin,
  activeSpan,
  isPlaying,
  onCodeChange,
  onStdinChange,
}: ControllerPaneProps) {
  const [editorView, setEditorView] = useState<EditorView | null>(null);
  const [inputOpen, setInputOpen] = useState(() =>
    Boolean(metadata.acceptsInput && metadata.defaultInputOpen),
  );
  const extensions = useMemo(() => controllerExtensions(metadata.id), [metadata.id]);
  const lineCount = code.split('\n').length;

  useEffect(() => {
    if (!editorView || !editorView.dom.isConnected) return;

    if (!activeSpan) {
      editorView.dispatch({ effects: setActiveSpan.of(null) });
      return;
    }

    const length = editorView.state.doc.length;
    const from = Math.min(activeSpan.from, length);
    const to = Math.min(activeSpan.to, length);

    if (to <= from) {
      editorView.dispatch({ effects: setActiveSpan.of(null) });
      return;
    }

    editorView.dispatch({ effects: setActiveSpan.of({ from, to }) });

    const scrollToActive = (behavior: ScrollBehavior) => {
      const active = editorView.dom.querySelector('.cm-active-token');
      if (active instanceof HTMLElement) {
        active.scrollIntoView({ block: 'center', inline: 'nearest', behavior });
      } else {
        editorView.dispatch({
          effects: EditorViewValue.scrollIntoView(from, { y: 'center' }),
        });
      }
    };

    scrollToActive(isPlaying ? 'auto' : 'smooth');
    const fallback = window.setTimeout(() => scrollToActive('auto'), 450);

    return () => window.clearTimeout(fallback);
  }, [activeSpan, editorView, isPlaying]);

  useEffect(() => {
    setInputOpen(Boolean(metadata.acceptsInput && metadata.defaultInputOpen));
  }, [metadata.id, metadata.acceptsInput, metadata.defaultInputOpen]);

  return (
    <section className="flex h-[420px] shrink-0 flex-col overflow-hidden border-b border-line bg-panel lg:h-auto lg:min-h-0 lg:w-[43%] lg:border-b-0 lg:border-r">
      <header className="flex shrink-0 items-center gap-2 border-b border-line px-3 py-2">
        <Code2 className="h-3.5 w-3.5 text-ink-soft" />
        <span className="text-[13px] font-medium text-ink">Controller</span>
        <span className="border-l border-line pl-2 font-mono text-[10px] text-ink-soft">
          {metadata.name}
        </span>
        <span className="ml-auto font-mono text-[10px] text-ink-faint">
          {metadata.hasCustomEditor
            ? 'canvas'
            : `${lineCount} ${lineCount === 1 ? 'line' : 'lines'}`}
        </span>
      </header>

      {metadata.acceptsInput && (
        <div className="shrink-0 border-b border-line bg-panel-strong">
          <button
            type="button"
            onClick={() => setInputOpen((open) => !open)}
            className="flex w-full items-center gap-2 whitespace-nowrap px-3 py-1.5 text-left text-[11px] text-ink-soft transition-colors hover:bg-board hover:text-ink"
          >
            <Terminal className="h-3.5 w-3.5" />
            <span className="whitespace-nowrap">{metadata.inputLabel ?? 'Program input'}</span>
            <span className="text-[10px] text-ink-faint">{stdin.length} chars</span>
            <ChevronDown
              className={cn(
                'ml-auto h-3.5 w-3.5 transition-transform',
                inputOpen && 'rotate-180',
              )}
            />
          </button>
          {inputOpen && (
            <div className="px-3 pb-3">
              <textarea
                value={stdin}
                onChange={(event) => onStdinChange(event.target.value)}
                spellCheck={false}
                rows={3}
                placeholder={metadata.inputPlaceholder ?? 'Type characters for the program to read...'}
                className="w-full resize-y rounded-[3px] border border-line bg-paper px-2.5 py-2 font-mono text-xs text-ink placeholder:text-ink-faint focus:border-signal focus:outline-none"
              />
              <p className="mt-1 text-[10px] text-ink-faint">
                {metadata.inputHint ?? 'The program reads from this buffer when it asks for input.'}
              </p>
            </div>
          )}
        </div>
      )}

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-paper">
        {!ready ? (
          <div className="flex flex-1 flex-col gap-2 p-3" aria-busy="true">
            {[72, 44, 84, 36, 62, 50].map((width, index) => (
              <div
                key={index}
                className="h-2 animate-pulse bg-line/50"
                style={{ width: `${width}%` }}
              />
            ))}
          </div>
        ) : CustomEditor ? (
          <CustomEditor code={code} onChange={onCodeChange} activeSpan={activeSpan} />
        ) : (
          <CodeMirror
            key={metadata.id}
            value={code}
            height="100%"
            theme={controllerTheme}
            extensions={extensions}
            onChange={onCodeChange}
            onCreateEditor={setEditorView}
            basicSetup={{
              lineNumbers: true,
              highlightActiveLineGutter: true,
              highlightActiveLine: true,
              foldGutter: false,
              dropCursor: true,
              allowMultipleSelections: false,
              indentOnInput: true,
              bracketMatching: true,
              closeBrackets: true,
              autocompletion: false,
              rectangularSelection: false,
              crosshairCursor: false,
              highlightSelectionMatches: false,
              searchKeymap: true,
              tabSize: 2,
            }}
          />
        )}
      </div>

      <footer className="flex shrink-0 items-center gap-2 border-t border-line bg-panel px-3 py-1.5 text-[10px] text-ink-faint">
        <span>Trace runs live, 200 ms after the last key</span>
        <span className="ml-auto">{getCategoryLabel(metadata.category)}</span>
      </footer>
    </section>
  );
}
