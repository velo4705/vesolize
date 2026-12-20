import type { LanguageCartridge } from '../../types/cartridge';
import { SkiStage } from './SkiStage';
import { compileSkiTrace, type SkiMachineState } from './interpreter';

export const skiCartridge: LanguageCartridge<SkiMachineState> = {
  id: 'ski',
  name: 'SKI Combinator Calculus',
  category: 'esoteric',
  difficulty: 'mind-bending',
  dsaConceptTag: 'Combinator Trees & Graph Reduction',
  summary:
    'SKI calculus has three combinators and application. S, K, and I rewrite trees without variables, and any lambda term can be translated into them.',
  dsaTakeaway:
    'Combinators are functions with no free variables. Graph reduction removes the need for environments, and the S rule duplicates work, which is why sharing matters in real evaluators.',
  cheatSheet: [
    {
      command: 'I x',
      label: 'Identity',
      description: 'I returns its argument.',
      trySnippet: 'I a',
      displaySnippet: 'I a',
    },
    {
      command: 'K x y',
      label: 'Kestrel',
      description: 'K keeps the first argument and discards the second.',
      trySnippet: 'K a b',
      displaySnippet: 'K a b',
    },
    {
      command: 'S x y z',
      label: 'Starling',
      description: 'S applies x to z and y to z, then applies the results.',
      trySnippet: 'S I I a',
      displaySnippet: 'S I I a',
    },
    {
      command: 'application',
      label: 'Juxtaposition',
      description: 'Application is left-associative.',
      trySnippet: 'S I I a',
      displaySnippet: 'f x y',
    },
    {
      command: 'a b c',
      label: 'Free constants',
      description: 'Lowercase names are opaque constants.',
      trySnippet: 'K a b',
      displaySnippet: 'a b c',
    },
    {
      command: 'normal form',
      label: 'Stop when irreducible',
      description: 'No S, K, or I redex remains.',
      trySnippet: 'K a b',
      displaySnippet: 'no redex',
    },
  ],
  examples: [
    {
      id: 'kestrel',
      title: 'Identity & Kestrel (K a b)',
      description: 'K keeps a and throws b away.',
      code: 'K a b',
    },
    {
      id: 'self-application',
      title: 'Self-Application (S I I a)',
      description: 'S duplicates a through I and ends at a a.',
      code: 'S I I a',
    },
    {
      id: 'reversal',
      title: 'Combinator Reversal (S (K (S I)) K a b)',
      description: 'A classic SKI term that eventually returns b a.',
      code: 'S (K (S I)) K a b',
    },
    {
      id: 'omega',
      title: 'Infinite Omega Loop (S I I (S I I))',
      description: 'The expression keeps reducing forever, so the step limit stops it.',
      code: 'S I I (S I I)',
    },
  ],
  compileTrace: compileSkiTrace,
  StageComponent: SkiStage,
};
