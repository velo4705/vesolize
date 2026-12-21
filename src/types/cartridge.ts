import type { FC } from 'react';

export interface TokenSpan {
  /** Character start offset in the source code. */
  from: number;
  /** Character end offset in the source code. */
  to: number;
}

export interface ExecutionStep<TState = unknown> {
  stepIndex: number;
  activeSpan: TokenSpan | null;
  /** Plain-English explanation, written for a non-technical reader. */
  narration: string;
  /** Cumulative console/stdout text up to this step. */
  output: string;
  /** Immutable snapshot for the visual stage. */
  machineState: TState;
  isHalted?: boolean;
  error?: string;
}

export interface CheatSheetItem {
  command: string;
  label: string;
  description: string;
  /** Clicking loads this mini-example into the controller. */
  trySnippet: string;
  /** Optional stdin loaded with the snippet. */
  tryInput?: string;
  /** Optional readable version for snippets that are invisible, such as Whitespace. */
  displaySnippet?: string;
}

export interface CodeExample {
  id: string;
  title: string;
  description: string;
  code: string;
  input?: string;
}

export interface ConceptTable {
  columns: string[];
  rows: Array<Array<string | number>>;
}

export interface ConceptNote {
  id: string;
  title: string;
  body: string;
  table?: ConceptTable;
  link?: {
    label: string;
    href: string;
  };
}

export type CartridgeCategory = 'esoteric' | 'low-level' | 'story';
export type CartridgeDifficulty = 'beginner' | 'intermediate' | 'mind-bending';

export interface CustomEditorProps {
  code: string;
  onChange: (code: string) => void;
  activeSpan: TokenSpan | null;
}

/**
 * A variant can either transpile into the family's base language or provide
 * its own trace compiler that returns the family's machine-state shape.
 * `spanMap` maps each base-code character back to a span in the variant source.
 */
export type SpanMap = TokenSpan | TokenSpan[];

export interface SubCartridge<TState = unknown> {
  id: string;
  name: string;
  badge?: string;
  summary: string;
  dsaTakeaway?: string;
  cheatSheet: CheatSheetItem[];
  examples: CodeExample[];
  concepts?: ConceptNote[];
  transpileToBase?: (code: string) => {
    baseCode: string;
    spanMap: SpanMap;
  };
  compileTrace?: (code: string, input?: string, maxSteps?: number) => ExecutionStep<TState>[];
}

export type SubCartridgeMetadata = Omit<
  SubCartridge<unknown>,
  'compileTrace' | 'transpileToBase'
>;

export interface CartridgeMetadata
  extends Omit<
    LanguageCartridge<unknown>,
    'StageComponent' | 'compileTrace' | 'subCartridges' | 'CustomEditorComponent'
  > {
  subCartridges?: SubCartridgeMetadata[];
  hasCustomEditor?: boolean;
}

export interface LanguageCartridge<TState = unknown> {
  id: string;
  name: string;
  category: CartridgeCategory;
  difficulty: CartridgeDifficulty;
  featuredRank?: number;
  /** e.g. "Arrays & Pointers", "LIFO Stacks", "2D Matrix & Stack" */
  dsaConceptTag: string;
  /** Two-sentence plain-English overview of the starting machine. */
  summary: string;
  /** How this machine relates to real-world CS/DSA concepts. */
  dsaTakeaway: string;
  cheatSheet: CheatSheetItem[];
  concepts?: ConceptNote[];
  examples: CodeExample[];
  acceptsInput?: boolean;
  inputLabel?: string;
  inputPlaceholder?: string;
  inputHint?: string;
  defaultInputOpen?: boolean;
  compileTrace: (code: string, input?: string, maxSteps?: number) => ExecutionStep<TState>[];
  StageComponent: FC<{ state: TState; output: string }>;
  CustomEditorComponent?: FC<CustomEditorProps>;
  subCartridges?: SubCartridge<TState>[];
}

/**
 * The registry stores cartridges whose stage state is already type-erased by
 * their own compileTrace. Keeping `any` at this single boundary lets each
 * cartridge stay fully typed internally.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyLanguageCartridge = LanguageCartridge<any>;
