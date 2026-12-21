import type { LanguageCartridge, SubCartridge } from '../../types/cartridge';
import { BefungeStage } from './BefungeStage';
import {
  compileBefunge98Trace,
  compileBefungeTrace,
  type BefungeMachineState,
} from './interpreter';

export const befungeCartridge: LanguageCartridge<BefungeMachineState> = {
  id: 'befunge',
  name: 'Funge',
  category: 'esoteric',
  difficulty: 'intermediate',
  featuredRank: 7,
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

const fungeVariants: SubCartridge<BefungeMachineState>[] = [
  {
    id: 'befunge93',
    name: 'Befunge-93',
    badge: 'Classic',
    summary: 'The original 80 by 25 2D playfield with eight stack and direction commands.',
    dsaTakeaway: befungeCartridge.dsaTakeaway,
    cheatSheet: befungeCartridge.cheatSheet,
    examples: befungeCartridge.examples,
  },
  {
    id: 'befunge98',
    name: 'Befunge-98 (Core)',
    badge: 'Extended',
    summary:
      'Adds q to quit, j to jump, semicolon comments, and quote character pushes on top of the 93 core.',
    dsaTakeaway:
      'Small instruction-set extensions change how the instruction pointer can move through the grid.',
    cheatSheet: [
      {
        command: 'q',
        label: 'Quit',
        description: 'Halt without needing an @.',
        trySnippet: '23+.q',
        displaySnippet: '23+.q prints 5',
      },
      {
        command: 'j',
        label: 'Jump',
        description: 'Pop n and skip n cells in the current direction.',
        trySnippet: '2j9.5.@',
        displaySnippet: '2j9.5.@ prints 5',
      },
      {
        command: ';',
        label: 'Comment',
        description: 'Skip until the next semicolon.',
        trySnippet: '1;ignored;.@',
        displaySnippet: '1;ignored;.@ prints 1',
      },
      {
        command: "'",
        label: 'Character push',
        description: 'Push the next cell as an ASCII code and skip it.',
        trySnippet: "'A,@",
        displaySnippet: "'A,@ prints A",
      },
    ],
    examples: [
      {
        id: 'quit',
        title: 'Quit with q',
        description: 'Print 5, then q halts the program.',
        code: '23+.q',
      },
      {
        id: 'jump',
        title: 'Jump Over Cells',
        description: 'j skips the 9 and the print, landing on 5.',
        code: '2j9.5.@',
      },
      {
        id: 'comment',
        title: 'Semicolon Comment',
        description: 'The text between semicolons is skipped.',
        code: '1;ignored;.@',
      },
      {
        id: 'quote',
        title: 'Quote Character Push',
        description: "Push A's ASCII code, print it, then halt.",
        code: "'A,@",
      },
    ],
    compileTrace: compileBefunge98Trace,
  },
];

befungeCartridge.subCartridges = fungeVariants;
