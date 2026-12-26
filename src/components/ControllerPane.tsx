import CodeMirror from '@uiw/react-codemirror';
import type { EditorView } from '@codemirror/view';
import { EditorView as EditorViewValue } from '@codemirror/view';
import { ChevronDown, Code2, Terminal } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { ComponentType, CSSProperties } from 'react';
import type {
  CartridgeMetadata,
  CustomEditorProps,
  TokenSpan,
} from '../types/cartridge';
import { getCategoryLabel } from '../cartridges/registry';
import { cn } from '../utils/cn';
import {
  breakpointExtension,
  controllerExtensions,
  controllerTheme,
  setActiveSpan,
  setBreakpointsEffect,
} from './editor/editorExtensions';

interface ControllerPaneProps {
  metadata: CartridgeMetadata;
  customEditor?: ComponentType<CustomEditorProps>;
  ready: boolean;
  code: string;
  stdin: string;
  activeSpan: TokenSpan | null;
  isPlaying: boolean;
  mobileHidden?: boolean;
  breakpoints: Set<number>;
  onCodeChange: (code: string) => void;
  onStdinChange: (input: string) => void;
  onToggleBreakpoint: (line: number) => void;
}

export function ControllerPane({
  metadata,
  customEditor: CustomEditor,
  ready,
  code,
  stdin,
  activeSpan,
  isPlaying,
  mobileHidden,
  breakpoints,
  onCodeChange,
  onStdinChange,
  onToggleBreakpoint,
}: ControllerPaneProps) {
  const [editorView, setEditorView] = useState<EditorView | null>(null);
  const [inputOpen, setInputOpen] = useState(() =>
    Boolean(metadata.acceptsInput && metadata.defaultInputOpen),
  );
  const [fontSize, setFontSize] = useState(13);
  const extensions = useMemo(
    () => [...controllerExtensions(metadata.id), breakpointExtension()],
    [metadata.id],
  );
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

  useEffect(() => {
    if (!editorView || !editorView.dom.isConnected) return;
    editorView.dispatch({
      effects: setBreakpointsEffect.of(Array.from(breakpoints)),
    });
  }, [breakpoints, editorView]);

  useEffect(() => {
    if (!editorView || !editorView.dom.isConnected) return;
    editorView.dom.style.fontSize = `${fontSize}px`;
    editorView.scrollDOM.style.fontSize = `${fontSize}px`;
    editorView.contentDOM.style.fontSize = `${fontSize}px`;
    const gutters = editorView.dom.querySelector('.cm-gutters') as HTMLElement | null;
    if (gutters) gutters.style.fontSize = `${Math.max(9, fontSize - 3)}px`;
  }, [fontSize, editorView]);

  return (
    <section
      role="region"
      aria-label="Code editor pane"
      className={cn(
        'flex h-[420px] shrink-0 flex-col overflow-hidden border-b border-line bg-panel md:h-auto md:min-h-0 md:w-[43%] md:border-b-0 md:border-r',
        mobileHidden && 'max-md:hidden',
      )}
    >
      <header className="flex shrink-0 items-center gap-2 border-b border-line px-3 py-2">
        <Code2 className="h-3.5 w-3.5 text-ink-soft" />
        <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Code Editor</span>
        <span className="border-l border-line pl-2 font-mono text-[12px] min-[1700px]:text-[14px] text-ink-soft">
          {metadata.name}
        </span>
        {!metadata.hasCustomEditor && (
          <div className="ml-1 flex items-center gap-1">
            <button
              type="button"
              onClick={() => setFontSize((size) => Math.max(13, size - 1))}
              disabled={fontSize <= 13}
              aria-label="Decrease editor font size"
              title="Decrease editor font size"
              className="h-8 min-w-8 border border-line bg-panel px-1 text-[12px] min-[1700px]:text-[14px] text-ink-soft hover:bg-board hover:text-ink disabled:opacity-30"
            >
              A-
            </button>
            <span className="w-5 text-center font-mono text-[11px] min-[1700px]:text-[13px] text-ink-faint">{fontSize}</span>
            <button
              type="button"
              onClick={() => setFontSize((size) => Math.min(22, size + 1))}
              disabled={fontSize >= 22}
              aria-label="Increase editor font size"
              title="Increase editor font size"
              className="h-8 min-w-8 border border-line bg-panel px-1 text-[12px] min-[1700px]:text-[14px] text-ink-soft hover:bg-board hover:text-ink disabled:opacity-30"
            >
              A+
            </button>
          </div>
        )}
        <span className="ml-auto font-mono text-[12px] min-[1700px]:text-[14px] text-ink-faint">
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
            className="flex w-full items-center gap-2 whitespace-nowrap px-3 py-1.5 text-left text-[13px] min-[1700px]:text-[15px] text-ink-soft transition-colors hover:bg-board hover:text-ink"
          >
            <Terminal className="h-3.5 w-3.5" />
            <span className="whitespace-nowrap">{metadata.inputLabel ?? 'Program input'}</span>
            <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">{stdin.length} chars</span>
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
              <p className="mt-1 text-[12px] min-[1700px]:text-[14px] text-ink-faint">
                {metadata.inputHint ?? 'The program reads from this buffer when it asks for input.'}
              </p>
            </div>
          )}
        </div>
      )}

      <div
        className="editor-font-shell flex min-h-0 flex-1 flex-col overflow-hidden bg-paper"
        style={{ '--editor-font-size': `${fontSize}px` } as CSSProperties}
        onClick={(event) => {
          const gutter = (event.target as HTMLElement | null)?.closest(
            '.cm-lineNumbers .cm-gutterElement',
          );
          if (!gutter) return;
          const line = Number(gutter.textContent);
          if (Number.isFinite(line)) onToggleBreakpoint(line);
        }}
      >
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

      <footer className="flex shrink-0 items-center gap-2 border-t border-line bg-panel px-3 py-1.5 text-[12px] min-[1700px]:text-[14px] text-ink-faint">
        <span>Trace runs live. Click a line number for a breakpoint.</span>
        <span className="ml-auto">{getCategoryLabel(metadata.category)}</span>
      </footer>
    </section>
  );
}
