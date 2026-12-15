import type { LanguageCartridge } from '../../types/cartridge';
import { BrainfuckStage } from './BrainfuckStage';
import { compileBrainfuckTrace, type BrainfuckMachineState } from './interpreter';

export const brainfuckCartridge: LanguageCartridge<BrainfuckMachineState> = {
  id: 'brainfuck',
  name: 'Brainfuck',
  category: 'esoteric',
  dsaConceptTag: 'Arrays & Pointers',
  summary:
    'Brainfuck gives you eight commands, a long strip of memory cells, and a pointer. Programs move the pointer, change cell values, loop while a cell is not zero, and read or print characters.',
  dsaTakeaway:
    'The tape is an array and the pointer is an index. A Brainfuck loop is a while-loop on one array slot, which is the same shape as many interpreters and low-level runtimes.',
  acceptsInput: true,
  inputHint: 'The comma command reads one character from this buffer.',
  cheatSheet: [
    {
      command: '>',
      label: 'Move right',
      description: 'Point at the next cell on the tape.',
      trySnippet: '++>+<',
    },
    {
      command: '<',
      label: 'Move left',
      description: 'Point at the previous cell on the tape.',
      trySnippet: '>+++<+',
    },
    {
      command: '+',
      label: 'Increment',
      description: 'Add one to the current cell, wrapping 255 back to 0.',
      trySnippet: '+++++',
    },
    {
      command: '-',
      label: 'Decrement',
      description: 'Subtract one from the current cell, wrapping 0 to 255.',
      trySnippet: '+++++--',
    },
    {
      command: '.',
      label: 'Print',
      description: 'Write the current cell as an ASCII character to the output.',
      trySnippet: '++++++++[>++++++++<-]>+.',
    },
    {
      command: ',',
      label: 'Read input',
      description: 'Read the next input character into the current cell.',
      trySnippet: ',.',
    },
    {
      command: '[ ... ]',
      label: 'Loop',
      description: 'Repeat the code inside while the current cell is non-zero.',
      trySnippet: '+++++[>+++++<-]',
    },
    {
      command: '[-]',
      label: 'Clear a cell',
      description: 'The common idiom for counting a cell down to zero.',
      trySnippet: '+++++[-]',
    },
  ],
  examples: [
    {
      id: 'simple-addition',
      title: 'Simple Addition (2 + 3)',
      description:
        'Two cells hold 2 and 3. The loop drains one into the other, so the final cell is 5.',
      code: '++>+++<[->+<]',
    },
    {
      id: 'print-hi',
      title: 'Print "HI"',
      description: 'Builds the ASCII codes for H and I, then prints them back to back.',
      code: '++++++++[>+++++++++<-]>.+.',
    },
    {
      id: 'countdown',
      title: 'Countdown Loop',
      description:
        'One cell counts 5 down to 0 while another starts at the ASCII code for 5 and counts down with it.',
      code: '++++++++++[>+++++<-]>+++<+++++[>.-<-]',
    },
    {
      id: 'hello-world',
      title: 'Hello World!',
      description:
        'Nested loops build each ASCII code, then the program prints the whole greeting. It is long, but every chunk is the same pattern.',
      code: '++++++++++[>+++++++>++++++++++>+++>+<<<<-]>++.>+.+++++++..+++.>++.<<+++++++++++++++.>.+++.------.--------.>+.>.',
    },
  ],
  compileTrace: compileBrainfuckTrace,
  StageComponent: BrainfuckStage,
};
