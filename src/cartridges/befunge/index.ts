import type { LanguageCartridge } from '../../types/cartridge';
import { BefungeStage } from './BefungeStage';
import { compileBefungeTrace, type BefungeMachineState } from './interpreter';

export const befungeCartridge: LanguageCartridge<BefungeMachineState> = {
  id: 'befunge',
  name: 'Befunge-93',
  category: 'esoteric',
  difficulty: 'intermediate',
  dsaConceptTag: '2D Grids & Instruction Pointers',
  summary:
    'Befunge code is a two-dimensional grid. The instruction pointer moves through it, and direction commands decide where it goes next.',
  dsaTakeaway:
    'The playfield is a 2D array, and the instruction pointer is a pair of coordinates plus a direction. Befunge also has a stack, so it combines array indexing with LIFO data.',
  acceptsInput: true,
  inputHint: 'The tilde command reads one character, and ampersand reads an integer.',
  cheatSheet: [
    {
      command: '> < ^ v',
      label: 'Directions',
      description: 'Change which way the instruction pointer travels.',
      trySnippet: 'v\n>1.@',
    },
    {
      command: '"..."',
      label: 'String mode',
      description: 'Push each character code until the next quote.',
      trySnippet: '"A",@',
    },
    {
      command: '0-9',
      label: 'Push a digit',
      description: 'Push a single-digit number onto the stack.',
      trySnippet: '123',
    },
    {
      command: '+ - * / %',
      label: 'Arithmetic',
      description: 'Pop two values, apply the operation, and push the result.',
      trySnippet: '23+.@',
    },
    {
      command: ': \\ $',
      label: 'Stack words',
      description: 'Duplicate, swap, or discard the top stack items.',
      trySnippet: '7:*.@',
    },
    {
      command: '_ |',
      label: 'Conditional direction',
      description: 'Pop a value and choose a direction based on whether it is zero.',
      trySnippet: '0_@',
    },
    {
      command: '# @',
      label: 'Bridge and halt',
      description: 'Skip the next cell, or stop the program.',
      trySnippet: '1#2.@',
    },
    {
      command: 'g p',
      label: 'Read and write the grid',
      description: 'Get or put a character by x and y coordinates.',
      trySnippet: '"A"00p00g,@',
    },
    {
      command: '~ ,',
      label: 'Input and output',
      description: 'Read a character, or print one from the stack.',
      trySnippet: '~,@',
    },
  ],
  concepts: [
    {
      id: 'wrapping',
      title: 'The playfield wraps',
      body: 'Moving past an edge wraps to the other side. A program can travel right forever and keep revisiting the same row, which is why direction and coordinates matter as much as the characters themselves.',
    },
  ],
  examples: [
    {
      id: 'hello-world',
      title: 'Hello World!',
      description:
        'The string is pushed in reverse, then the >:#,_@ loop prints it one character at a time.',
      code: '"!dlroW olleH">:#,_@',
    },
    {
      id: 'math',
      title: 'Stack Math',
      description: 'Push 2 and 3, add them, print the integer, then halt.',
      code: '23+.@',
    },
    {
      id: 'turn-down',
      title: 'Turn Down',
      description:
        'The first cell turns the pointer down. The next row turns it right, then prints 1.',
      code: 'v\n>1.@',
    },
    {
      id: 'square',
      title: 'Square a Number',
      description: 'Push 7, duplicate it, multiply the pair, and print 49.',
      code: '7:*.@',
    },
  ],
  compileTrace: compileBefungeTrace,
  StageComponent: BefungeStage,
};
