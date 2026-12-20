import type { LanguageCartridge } from '../../types/cartridge';
import { UnderloadStage } from './UnderloadStage';
import { compileUnderloadTrace, type UnderloadMachineState } from './interpreter';

export const underloadCartridge: LanguageCartridge<UnderloadMachineState> = {
  id: 'underload',
  name: 'Underload',
  category: 'esoteric',
  difficulty: 'intermediate',
  dsaConceptTag: 'Concatenative String Stacks',
  summary:
    'Underload is a stack of strings. Parentheses push code as data, and ^ feeds a string back into the instruction stream.',
  dsaTakeaway:
    'Code and data are the same type, so a program can quote, transform, and execute itself. This is the core of concatenative metaprogramming.',
  cheatSheet: [
    {
      command: '(...)',
      label: 'Push a string',
      description: 'Everything inside the parentheses becomes one stack value.',
      trySnippet: '(HELLO WORLD)S',
      displaySnippet: '(HELLO)',
    },
    {
      command: ':',
      label: 'DUP',
      description: 'Duplicate the top string.',
      trySnippet: '(abc):S S',
      displaySnippet: '(abc):',
    },
    {
      command: '!',
      label: 'DROP',
      description: 'Discard the top string.',
      trySnippet: '(abc)!',
      displaySnippet: '(abc)!',
    },
    {
      command: '~',
      label: 'SWAP',
      description: 'Exchange the top two strings.',
      trySnippet: '(a)(b)~S',
      displaySnippet: '(a)(b)~',
    },
    {
      command: '*',
      label: 'CONCAT',
      description: 'Concatenate the top two strings.',
      trySnippet: '(Hello)( World)*S',
      displaySnippet: '(Hello)( World)*',
    },
    {
      command: 'a',
      label: 'Wrap',
      description: 'Wrap the top string in parentheses.',
      trySnippet: '(abc)a^',
      displaySnippet: '(abc)a',
    },
    {
      command: '^',
      label: 'Evaluate',
      description: 'Pop a string and splice it into the instruction stream.',
      trySnippet: '(abc)a^',
      displaySnippet: '(abc)a^',
    },
    {
      command: 'S',
      label: 'Print',
      description: 'Output the top string without popping it.',
      trySnippet: '(HELLO WORLD)S',
      displaySnippet: '(HELLO WORLD)S',
    },
  ],
  examples: [
    {
      id: 'concat',
      title: 'String Concatenation (*)',
      description: 'Two literals combine into Hello World and print.',
      code: '(Hello)( World)*S',
    },
    {
      id: 'quoting-eval',
      title: 'Quoting & Eval (a + ^)',
      description: 'a wraps abc into (abc), then ^ executes that string as code.',
      code: '(abc)a^',
    },
    {
      id: 'bounded-loop',
      title: 'Infinite / Bounded Loop',
      description:
        'The string duplicates itself before evaluation, so the stream grows until the step limit stops it.',
      code: '(:^):^',
    },
    {
      id: 'hello',
      title: 'Print "HELLO WORLD"',
      description: 'Push the whole string and print it.',
      code: '(HELLO WORLD)S',
    },
  ],
  compileTrace: compileUnderloadTrace,
  StageComponent: UnderloadStage,
};
