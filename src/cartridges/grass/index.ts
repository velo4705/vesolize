import type { LanguageCartridge } from '../../types/cartridge';
import { GrassStage } from './GrassStage';
import { compileGrassTrace, type GrassMachineState } from './interpreter';

const printW = 'WwwwwwWwww';
const successor = 'WwwwwwWwwwwWwww';
const identity = 'wWww';
const multi = `${printW}v${successor}`;

export const grassCartridge: LanguageCartridge<GrassMachineState> = {
  id: 'grass',
  name: 'Grass',
  category: 'esoteric',
  difficulty: 'mind-bending',
  dsaConceptTag: 'De Bruijn Closures & Functional VM',
  summary:
    'Grass is a tiny functional language of w, W, and v tokens. A run of w opens a function, W groups resolve De Bruijn indices, and v separates chunks.',
  dsaTakeaway:
    'De Bruijn indices replace variable names with distance from the binder. A closure carries its body and environment, and the SECD-style stack shows how application rewrites the machine.',
  concepts: [
    {
      id: 'grass-encoding',
      title: 'Reading the tokens',
      body: 'Chunks are separated by v. A chunk starting with w defines a closure, and the leading w count is its arity. Inside a body, W followed by k w characters resolves De Bruijn index k-2. The starting environment is #0 In, #1 the integer 119, #2 Succ, and #3 Out.',
    },
  ],
  cheatSheet: [
    {
      command: 'w / W / v only',
      label: 'The alphabet',
      description: 'Everything else is ignored. Full-width ｗ, Ｗ, and ｖ count too.',
      trySnippet: printW,
      displaySnippet: 'WwwwwwWwww',
    },
    {
      command: 'leading w run',
      label: 'Function arity',
      description: 'A chunk that starts with w defines a closure with that many parameters.',
      trySnippet: identity,
      displaySnippet: 'wWww has arity 1',
    },
    {
      command: 'W + k w',
      label: 'De Bruijn index',
      description: 'Resolve index k-2 in the current environment.',
      trySnippet: identity,
      displaySnippet: 'Www resolves #0',
    },
    {
      command: '#0 #1 #2 #3',
      label: 'Starting environment',
      description: 'In, 119, Succ, Out. Later chunks add closures above them.',
      trySnippet: printW,
      displaySnippet: 'Out is #3 and 119 is #1',
    },
    {
      command: 'v',
      label: 'Chunk separator',
      description: 'Each chunk is a definition or an application, executed in order.',
      trySnippet: multi,
      displaySnippet: 'print w then run Succ',
    },
    {
      command: 'Out',
      label: 'Character output',
      description: 'Out(119) prints w. Out(Succ(119)) prints x.',
      trySnippet: successor,
      displaySnippet: 'WwwwwwWwwwwWwww',
    },
    {
      command: 'Succ',
      label: 'Successor',
      description: 'Succ(n) returns (n + 1) mod 256.',
      trySnippet: successor,
      displaySnippet: 'Succ(119) = 120',
    },
  ],
  examples: [
    {
      id: 'print-w',
      title: "Print 'w' Primitive",
      description: 'Resolve Out and 119, then apply Out to it.',
      code: printW,
    },
    {
      id: 'succ',
      title: 'Successor (Succ) Application',
      description: 'Out(Succ(119)) becomes Out(120), which prints x.',
      code: successor,
    },
    {
      id: 'identity',
      title: 'Identity Closure (wWww)',
      description: 'The body resolves #0, the only argument.',
      code: identity,
    },
    {
      id: 'multi',
      title: 'Multi-Char Output',
      description: 'Two chunks print w and then x.',
      code: multi,
    },
  ],
  compileTrace: compileGrassTrace,
  StageComponent: GrassStage,
};
