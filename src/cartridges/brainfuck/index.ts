import type { LanguageCartridge } from '../../types/cartridge';
import { BrainfuckStage } from './BrainfuckStage';
import { compileBrainfuckTrace, type BrainfuckMachineState } from './interpreter';

const ASCII_CONTROL_NAMES = [
  'NUL',
  'SOH',
  'STX',
  'ETX',
  'EOT',
  'ENQ',
  'ACK',
  'BEL',
  'BS',
  'TAB',
  'LF',
  'VT',
  'FF',
  'CR',
  'SO',
  'SI',
  'DLE',
  'DC1',
  'DC2',
  'DC3',
  'DC4',
  'NAK',
  'SYN',
  'ETB',
  'CAN',
  'EM',
  'SUB',
  'ESC',
  'FS',
  'GS',
  'RS',
  'US',
];

const ASCII_ROWS = Array.from({ length: 128 }, (_, code) => [
  code,
  `0x${code.toString(16).toUpperCase().padStart(2, '0')}`,
  code === 32
    ? 'space'
    : code < 32
      ? ASCII_CONTROL_NAMES[code]
      : code === 127
        ? 'DEL'
        : String.fromCharCode(code),
]);

export const brainfuckCartridge: LanguageCartridge<BrainfuckMachineState> = {
  id: 'brainfuck',
  name: 'Brainfuck',
  category: 'esoteric',
  difficulty: 'beginner',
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
  concepts: [
    {
      id: 'ascii',
      title: 'ASCII reference',
      body: 'Brainfuck cells hold byte values. The dot command (.) prints the current value as an ASCII character, so this table turns a cell number into the character you see in the output. Codes 0 to 31 are control characters, 32 to 126 are printable, and 127 is delete.',
      table: {
        columns: ['Dec', 'Hex', 'Char'],
        rows: ASCII_ROWS,
      },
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
