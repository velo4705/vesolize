import type { LanguageCartridge } from '../../types/cartridge';
import { ForthStage } from './ForthStage';
import { compileForthTrace, type ForthMachineState } from './interpreter';

export const forthCartridge: LanguageCartridge<ForthMachineState> = {
  id: 'forth',
  name: 'Forth',
  category: 'low-level',
  difficulty: 'intermediate',
  dsaConceptTag: 'LIFO Stacks',
  summary:
    'Forth is a stack machine: numbers go on a data stack, and words work on the top items. You can also define new words, and DO ... LOOP gives you counted repetition.',
  dsaTakeaway:
    'Every Forth expression becomes a short run of pushes and pops. Function calls, expression evaluators, undo history, and depth-first search all lean on that same last-in, first-out discipline.',
  cheatSheet: [
    {
      command: '+',
      label: 'Add',
      description: 'Pop two numbers, add them, and push the result.',
      trySnippet: '3 4 + .',
    },
    {
      command: 'DUP',
      label: 'Duplicate',
      description: 'Copy the top stack item.',
      trySnippet: '7 DUP * .',
    },
    {
      command: 'SWAP',
      label: 'Swap',
      description: 'Exchange the top two stack items.',
      trySnippet: '1 2 SWAP . .',
    },
    {
      command: 'OVER',
      label: 'Over',
      description: 'Copy the second item to the top.',
      trySnippet: '10 20 OVER + . .',
    },
    {
      command: '.',
      label: 'Print',
      description: 'Pop the top number and write it to the output.',
      trySnippet: '42 .',
    },
    {
      command: ': NAME ... ;',
      label: 'Define a word',
      description: 'Compile a new dictionary word from the tokens inside the definition.',
      trySnippet: ': SQUARE DUP * ; 6 SQUARE .',
    },
    {
      command: 'DO ... LOOP',
      label: 'Counted loop',
      description: 'Start at the top value and repeat until the limit below it is reached.',
      trySnippet: '5 0 DO I . LOOP',
    },
    {
      command: 'I',
      label: 'Loop index',
      description: 'Push the current DO loop index.',
      trySnippet: '3 0 DO I . LOOP',
    },
  ],
  concepts: [
    {
      id: 'two-stacks',
      title: 'Two stacks, two jobs',
      body: 'The data stack carries values between words. The return stack carries loop bookkeeping: DO stores a limit and index, and LOOP updates them. Keeping the two separate is what lets a Forth word use the data stack without losing its place in a loop.',
    },
  ],
  examples: [
    {
      id: 'stack-math',
      title: 'Stack Math',
      description:
        'Forth reads left to right: push 3, push 4, add, push 2, multiply, then print. No parentheses are needed.',
      code: '3 4 + 2 * .',
    },
    {
      id: 'stack-juggling',
      title: 'Stack Juggling (DUP, SWAP, OVER)',
      description:
        'DUP copies the top item, SWAP exchanges the top two, and OVER copies the second item. Keep an eye on the tower as each one runs.',
      code: '10 20 30 SWAP OVER DUP + . . .',
    },
    {
      id: 'square-word',
      title: 'Custom Word (SQUARE)',
      description:
        'Define SQUARE once, then call it like any built-in word. The dictionary panel records the new definition.',
      code: ': SQUARE DUP * ; 7 SQUARE .',
    },
    {
      id: 'countdown-loop',
      title: 'Countdown Loop (DO ... LOOP)',
      description:
        'DO starts a counted loop. I is the current index; LOOP increments it until the limit is reached.',
      code: ': COUNTDOWN 5 0 DO 5 I - . LOOP ; COUNTDOWN',
    },
  ],
  compileTrace: compileForthTrace,
  StageComponent: ForthStage,
};
