import { StateEffect, StateField } from '@codemirror/state';
import type { Extension, Range } from '@codemirror/state';
import { Decoration, EditorView, WidgetType } from '@codemirror/view';
import type { DecorationSet } from '@codemirror/view';
import type { TokenSpan } from '../../types/cartridge';

export const setActiveSpan = StateEffect.define<TokenSpan | null>();
export const setBreakpointsEffect = StateEffect.define<number[]>();

const activeTokenMark = Decoration.mark({ class: 'cm-active-token' });

const activeSpanField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(value, transaction) {
    let next = value.map(transaction.changes);

    for (const effect of transaction.effects) {
      if (!effect.is(setActiveSpan)) continue;
      const span = effect.value;
      if (!span || span.to <= span.from) {
        next = Decoration.none;
      } else {
        next = Decoration.set([activeTokenMark.range(span.from, span.to)]);
      }
    }

    return next;
  },
  provide: (field) => EditorView.decorations.from(field),
});

const breakpointLineDecoration = Decoration.line({ class: 'cm-breakpoint-line' });

const breakpointField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(value, transaction) {
    let next = value.map(transaction.changes);
    for (const effect of transaction.effects) {
      if (!effect.is(setBreakpointsEffect)) continue;
      const ranges = effect.value
        .filter((line) => line >= 1 && line <= transaction.state.doc.lines)
        .sort((left, right) => left - right)
        .map((line) =>
          breakpointLineDecoration.range(transaction.state.doc.line(line).from),
        );
      next = Decoration.set(ranges, true);
    }
    return next;
  },
  provide: (field) => EditorView.decorations.from(field),
});

export function breakpointExtension(): Extension {
  return breakpointField;
}

function mark(
  ranges: Range<Decoration>[],
  from: number,
  to: number,
  className: string,
) {
  if (to > from) {
    ranges.push(Decoration.mark({ class: className }).range(from, to));
  }
}

function brainfuckSyntax(text: string) {
  const ranges: Range<Decoration>[] = [];

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (char === '>' || char === '<') mark(ranges, index, index + 1, 'cm-bf-pointer');
    else if (char === '[' || char === ']') mark(ranges, index, index + 1, 'cm-bf-bracket');
    else if (char === '+' || char === '-') mark(ranges, index, index + 1, 'cm-bf-math');
    else if (char === '.' || char === ',') mark(ranges, index, index + 1, 'cm-bf-io');
    else if (!/\s/.test(char)) mark(ranges, index, index + 1, 'cm-syn-comment');
  }

  return Decoration.set(ranges, true);
}

const FORTH_CONTROL = new Set([':', ';', 'DO', 'LOOP', 'I']);
const FORTH_OPS = new Set([
  '+',
  '-',
  '*',
  '/',
  'MOD',
  'DUP',
  'SWAP',
  'OVER',
  'DROP',
  'ROT',
  '2DUP',
  '2DROP',
  'NEGATE',
  'ABS',
  '<',
  '>',
  '=',
  '0=',
  '0<',
  'DEPTH',
]);
const FORTH_IO = new Set(['.', 'CR', 'EMIT']);

class WhitespaceLineEndWidget extends WidgetType {
  private index: number;

  constructor(index: number) {
    super();
    this.index = index;
  }

  eq(other: WhitespaceLineEndWidget): boolean {
    return other.index === this.index;
  }

  toDOM(): HTMLElement {
    const span = document.createElement('span');
    span.className = 'cm-ws-lf';
    span.textContent = '[LF]';
    return span;
  }

  ignoreEvent(): boolean {
    return true;
  }
}

function whitespaceSyntax(text: string) {
  const ranges: Range<Decoration>[] = [];

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (char === ' ') {
      ranges.push(
        Decoration.mark({
          class: 'cm-ws cm-ws-space',
          attributes: { 'data-ws-index': String(index) },
        }).range(index, index + 1),
      );
    } else if (char === '\t') {
      ranges.push(
        Decoration.mark({
          class: 'cm-ws cm-ws-tab',
          attributes: { 'data-ws-index': String(index) },
        }).range(index, index + 1),
      );
    } else if (char === '\n') {
      ranges.push(
        Decoration.widget({
          widget: new WhitespaceLineEndWidget(index),
          side: 1,
        }).range(index),
      );
    } else {
      mark(ranges, index, index + 1, 'cm-ws-ignored');
    }
  }

  return Decoration.set(ranges, true);
}

function forthSyntax(text: string) {
  const ranges: Range<Decoration>[] = [];
  let index = 0;
  let expectDefinitionName = false;

  while (index < text.length) {
    const char = text[index];

    if (/\s/.test(char)) {
      index += 1;
      continue;
    }

    const atTokenStart = index === 0 || /\s/.test(text[index - 1]);

    if (char === '\\' && atTokenStart) {
      const start = index;
      while (index < text.length && text[index] !== '\n') index += 1;
      mark(ranges, start, index, 'cm-syn-comment');
      continue;
    }

    if (char === '(' && atTokenStart) {
      const start = index;
      index += 1;
      while (index < text.length && text[index] !== ')') index += 1;
      if (text[index] === ')') index += 1;
      mark(ranges, start, index, 'cm-syn-comment');
      continue;
    }

    const start = index;
    while (index < text.length && !/\s/.test(text[index])) index += 1;
    const token = text.slice(start, index);
    const upper = token.toUpperCase();

    if (token === ':') {
      mark(ranges, start, index, 'cm-syn-control');
      expectDefinitionName = true;
      continue;
    }

    if (expectDefinitionName) {
      mark(ranges, start, index, 'cm-syn-def');
      expectDefinitionName = false;
      continue;
    }

    if (/^-?\d+$/.test(token)) mark(ranges, start, index, 'cm-syn-number');
    else if (FORTH_CONTROL.has(upper)) mark(ranges, start, index, 'cm-syn-control');
    else if (FORTH_OPS.has(upper)) mark(ranges, start, index, 'cm-syn-op');
    else if (FORTH_IO.has(upper)) mark(ranges, start, index, 'cm-syn-io');
    else mark(ranges, start, index, 'cm-syn-word');
  }

  return Decoration.set(ranges, true);
}

function syntaxField(languageId: string): Extension {
  return StateField.define<DecorationSet>({
    create: (state) => {
      const text = state.doc.toString();
      if (languageId === 'brainfuck') return brainfuckSyntax(text);
      if (languageId === 'whitespace') return whitespaceSyntax(text);
      return forthSyntax(text);
    },
    update: (value, transaction) => {
      if (!transaction.docChanged) return value;
      const text = transaction.state.doc.toString();
      if (languageId === 'brainfuck') return brainfuckSyntax(text);
      if (languageId === 'whitespace') return whitespaceSyntax(text);
      return forthSyntax(text);
    },
    provide: (field) => EditorView.decorations.from(field),
  });
}

export function controllerExtensions(languageId: string): Extension[] {
  return [
    activeSpanField,
    syntaxField(languageId),
    EditorView.lineWrapping,
    EditorView.contentAttributes.of({
      'aria-label': `${languageId} code controller`,
      spellcheck: 'false',
      autocapitalize: 'off',
    }),
  ];
}

export const controllerTheme = EditorView.theme(
  {
    '&': {
      height: '100%',
      backgroundColor: 'transparent',
      color: 'var(--color-ink)',
      fontSize: 'var(--editor-font-size, 13px)',
    },
    '&.cm-focused': {
      outline: 'none',
    },
    '.cm-scroller': {
      fontFamily: 'var(--font-mono)',
      lineHeight: '1.7',
      overflow: 'auto',
    },
    '.cm-content': {
      padding: '12px 0 28px',
      caretColor: 'var(--color-signal)',
    },
    '.cm-line': {
      padding: '0 16px',
    },
    '.cm-gutters': {
      backgroundColor: 'var(--color-paper)',
      color: 'var(--color-ink-faint)',
      borderRight: '1px solid var(--color-line)',
      paddingLeft: '6px',
    },
    '.cm-lineNumbers .cm-gutterElement': {
      minWidth: '30px',
      padding: '0 9px 0 0',
      fontSize: 'calc(var(--editor-font-size, 13px) - 3px)',
    },
    '.cm-activeLine': {
      backgroundColor: 'color-mix(in srgb, var(--color-ink) 3.5%, transparent)',
    },
    '.cm-activeLineGutter': {
      backgroundColor: 'color-mix(in srgb, var(--color-ink) 3.5%, transparent)',
      color: 'var(--color-signal)',
    },
    '.cm-cursor, .cm-dropCursor': {
      borderLeftColor: 'var(--color-signal)',
    },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection': {
      backgroundColor: 'color-mix(in srgb, var(--color-blueprint) 18%, transparent)',
    },
    '.cm-matchingBracket': {
      backgroundColor: 'color-mix(in srgb, var(--color-blueprint) 13%, transparent)',
      color: 'var(--color-blueprint)',
      outline: '1px solid color-mix(in srgb, var(--color-blueprint) 40%, transparent)',
    },
    '.cm-nonmatchingBracket': {
      color: 'var(--color-signal)',
    },
    '.cm-placeholder': {
      color: 'var(--color-ink-faint)',
    },
    '.cm-panels': {
      backgroundColor: 'var(--color-panel)',
      color: 'var(--color-ink)',
      borderColor: 'var(--color-line)',
    },
    '.cm-searchMatch': {
      backgroundColor: 'color-mix(in srgb, var(--color-ochre) 18%, transparent)',
      outline: '1px solid color-mix(in srgb, var(--color-ochre) 38%, transparent)',
    },
    '.cm-tooltip': {
      backgroundColor: 'var(--color-panel)',
      border: '1px solid var(--color-line)',
      color: 'var(--color-ink)',
    },
  },
  { dark: false },
);
