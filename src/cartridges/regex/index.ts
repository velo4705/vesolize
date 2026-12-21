import type { LanguageCartridge } from '../../types/cartridge';
import { RegexStage } from './RegexStage';
import { compileRegexTrace, type RegexMachineState } from './interpreter';

export const regexCartridge: LanguageCartridge<RegexMachineState> = {
  id: 'regex',
  name: 'Regex Engine',
  category: 'low-level',
  difficulty: 'intermediate',
  featuredRank: 6,
  dsaConceptTag: 'NFA State Graphs & Backtracking',
  summary:
    'A regex engine matches a pattern against a string by exploring states and backing out of dead ends. This one compiles the pattern to a small NFA and runs it with a backtracking stack.',
  dsaTakeaway:
    'Regular expressions are graphs of choices. Quantifiers create loops, alternation creates branches, and backtracking is depth-first search over the possible matches.',
  acceptsInput: true,
  inputLabel: 'Test string',
  inputPlaceholder: 'aaab',
  inputHint: 'The pattern is in the controller. This string is the text it runs against.',
  defaultInputOpen: true,
  cheatSheet: [
    {
      command: 'a+b',
      label: 'Literal and quantifier',
      description: 'One or more a characters, followed by b.',
      trySnippet: 'a+b',
      tryInput: 'aaab',
    },
    {
      command: '\\d',
      label: 'Digit class',
      description: '\\d matches one digit. \\w matches word characters and \\s matches whitespace.',
      trySnippet: '\\d{2}',
      tryInput: '42',
    },
    {
      command: '[A-Z]{2}-\\d{2}',
      label: 'Classes and counts',
      description: 'Character ranges combine with counted repeats.',
      trySnippet: '[A-Z]{2}-\\d{2}',
      tryInput: 'AB-12',
    },
    {
      command: '(cat|dog)s?',
      label: 'Alternation',
      description: 'A group can choose between alternatives, and s? makes one character optional.',
      trySnippet: '(cat|dog)s?',
      tryInput: 'dogs',
    },
    {
      command: '^a+$',
      label: 'Anchors',
      description: '^ pins the match to the start and $ pins it to the end.',
      trySnippet: '^a+$',
      tryInput: 'aaa',
    },
    {
      command: 'a+ab',
      label: 'Backtracking',
      description: 'The greedy a+ gives back characters until the rest of the pattern can match.',
      trySnippet: 'a+ab',
      tryInput: 'aaab',
    },
  ],
  examples: [
    {
      id: 'literal-quantifier',
      title: 'Literal & Quantifier (a+b)',
      description: 'a+ takes as many a characters as it can, then b must match.',
      code: 'a+b',
      input: 'aaab',
    },
    {
      id: 'backtracking-demo',
      title: 'Backtracking Demo (a+ab)',
      description:
        'The first a+ eats all three a characters, then fails on ab. It gives one back, and the rest matches.',
      code: 'a+ab',
      input: 'aaab',
    },
    {
      id: 'alternation',
      title: 'Alternation ((cat|dog)s?)',
      description: 'The group tries cat, then dog, and the optional s can extend either one.',
      code: '(cat|dog)s?',
      input: 'dogs',
    },
    {
      id: 'simple-code',
      title: 'Simple Code ([A-Z]{2}-\\d{2})',
      description: 'Two capital letters, a dash, and two digits.',
      code: '[A-Z]{2}-\\d{2}',
      input: 'AB-12',
    },
  ],
  compileTrace: compileRegexTrace,
  StageComponent: RegexStage,
};
