import type {
  LanguageCartridge,
  SpanMap,
  SubCartridge,
  TokenSpan,
} from '../../types/cartridge';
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

const OOK_TO_COMMAND: Record<string, string> = {
  'Ook. Ook?': '>',
  'Ook? Ook.': '<',
  'Ook. Ook.': '+',
  'Ook! Ook!': '-',
  'Ook! Ook.': '.',
  'Ook. Ook!': ',',
  'Ook! Ook?': '[',
  'Ook? Ook!': ']',
};

const PIKA_TO_COMMAND: Record<string, string> = {
  pipi: '>',
  pichu: '<',
  pi: '+',
  ka: '-',
  pikachu: '.',
  pikapi: ',',
  pika: '[',
  chu: ']',
};

const SPOON_CODES: Array<[string, string | null]> = (
  [
    ['00101111', null],
    ['00101110', null],
    ['0010110', ','],
    ['001010', '.'],
    ['00100', '['],
    ['0011', ']'],
    ['011', '<'],
    ['010', '>'],
    ['000', '-'],
    ['1', '+'],
  ] as Array<[string, string | null]>
).sort((left, right) => right[0].length - left[0].length);

function withSpans(
  code: string,
  pattern: RegExp,
  mapToken: (token: string, index: number) => string | null,
): { baseCode: string; spanMap: SpanMap } {
  const spans: TokenSpan[] = [];
  let baseCode = '';
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(code)) !== null) {
    const command = mapToken(match[0], match.index);
    if (command === null) continue;
    baseCode += command;
    spans.push({ from: match.index, to: match.index + match[0].length });
  }

  return { baseCode, spanMap: spans };
}

function toOok(base: string): string {
  const reverse: Record<string, string> = Object.fromEntries(
    Object.entries(OOK_TO_COMMAND).map(([ook, command]) => [command, ook]),
  );
  return base
    .split('')
    .filter((char) => reverse[char])
    .map((char) => reverse[char])
    .join(' ');
}

function toPikalang(base: string): string {
  const reverse: Record<string, string> = Object.fromEntries(
    Object.entries(PIKA_TO_COMMAND).map(([pika, command]) => [command, pika]),
  );
  return base
    .split('')
    .filter((char) => reverse[char])
    .map((char) => reverse[char])
    .join(' ');
}

function toSpoon(base: string): string {
  const reverse: Record<string, string> = Object.fromEntries(
    SPOON_CODES.filter(([, command]) => command).map(([binary, command]) => [command as string, binary]),
  );
  return base
    .split('')
    .filter((char) => reverse[char])
    .map((char) => reverse[char])
    .join(' ');
}

const ookHi = toOok('++++++++[>+++++++++<-]>.+.');
const pikaHi = toPikalang('++++++++[>+++++++++<-]>.+.');
const spoonHi = toSpoon('++++++++[>+++++++++<-]>.+.');

export const brainfuckCartridge: LanguageCartridge<BrainfuckMachineState> = {
  id: 'brainfuck',
  name: 'Brainfuck',
  category: 'esoteric',
  difficulty: 'beginner',
  featuredRank: 1,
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

const brainfuckVariants: SubCartridge<BrainfuckMachineState>[] = [
  {
    id: 'standard',
    name: 'Brainfuck (Standard)',
    badge: 'Classic',
    summary: 'Brainfuck gives you eight commands, a long strip of memory cells, and a pointer.',
    dsaTakeaway:
      'The tape is an array and the pointer is an index. A loop is a while-loop on one array slot.',
    cheatSheet: brainfuckCartridge.cheatSheet,
    examples: brainfuckCartridge.examples,
  },
  {
    id: 'ook',
    name: 'Ook!',
    badge: 'Reskin',
    summary:
      'Ook! is Brainfuck written with orangutan words. Two Ook tokens make one command.',
    dsaTakeaway: 'A token substitution can change the surface syntax without changing the machine.',
    cheatSheet: [
      {
        command: 'Ook. Ook?',
        label: 'Move right',
        description: 'One of the eight token pairs.',
        trySnippet: toOok('++>+<'),
        displaySnippet: 'Ook. Ook?',
      },
      {
        command: 'Ook! Ook?',
        label: 'Open a loop',
        description: 'The pair maps to [.',
        trySnippet: toOok('+++++[>+++++<-]'),
        displaySnippet: 'Ook! Ook?',
      },
      {
        command: 'Ook! Ook.',
        label: 'Print',
        description: 'The pair maps to the dot command.',
        trySnippet: ookHi,
        displaySnippet: 'prints HI',
      },
    ],
    examples: [
      {
        id: 'ook-hi',
        title: 'Print HI',
        description: 'The standard Brainfuck HI program, reskinned in Ook words.',
        code: ookHi,
      },
      {
        id: 'ook-add',
        title: 'Add 2 + 3',
        description: 'The loop moves one cell into another.',
        code: toOok('++>+++<[->+<]'),
      },
      {
        id: 'ook-countdown',
        title: 'Countdown Loop',
        description: 'Nested loops print 54321.',
        code: toOok('++++++++++[>+++++<-]>+++<+++++[>.-<-]'),
      },
    ],
    transpileToBase: (code) => {
      const tokens = Array.from(code.matchAll(/Ook[.!?]/gi));
      if (tokens.length % 2 !== 0) throw new Error('Ook! needs an even number of tokens.');
      const spans: TokenSpan[] = [];
      let baseCode = '';
      for (let index = 0; index < tokens.length; index += 2) {
        const first = tokens[index];
        const second = tokens[index + 1];
        const canonical = (token: string) =>
          `${token.charAt(0).toUpperCase()}${token.slice(1).toLowerCase()}`;
        const key = `${canonical(first[0])} ${canonical(second[0])}`;
        const command = OOK_TO_COMMAND[key];
        if (!command) throw new Error(`Unknown Ook pair ${key}.`);
        baseCode += command;
        spans.push({
          from: (first.index ?? 0),
          to: (second.index ?? 0) + second[0].length,
        });
      }
      return { baseCode, spanMap: spans };
    },
  },
  {
    id: 'pikalang',
    name: 'Pikalang',
    badge: 'Reskin',
    summary:
      'Pikalang is Brainfuck with Pikachu sounds. Each whitespace-separated word maps to one command.',
    dsaTakeaway: 'The language is a token table over the same tape machine.',
    cheatSheet: [
      {
        command: 'pipi',
        label: 'Move right',
        description: 'Pikachu says pipi.',
        trySnippet: toPikalang('++>+<'),
        displaySnippet: 'pipi',
      },
      {
        command: 'pika',
        label: 'Open loop',
        description: 'The matching close is chu.',
        trySnippet: toPikalang('+++++[>+++++<-]'),
        displaySnippet: 'pika ... chu',
      },
      {
        command: 'pikachu',
        label: 'Print',
        description: 'Output the current cell.',
        trySnippet: pikaHi,
        displaySnippet: 'prints HI',
      },
    ],
    examples: [
      {
        id: 'pika-hi',
        title: 'Print HI',
        description: 'Brainfuck HI in Pikachu sounds.',
        code: pikaHi,
      },
      {
        id: 'pika-add',
        title: 'Add 2 + 3',
        description: 'The same transfer loop, tokenized as Pikalang.',
        code: toPikalang('++>+++<[->+<]'),
      },
      {
        id: 'pika-countdown',
        title: 'Countdown Loop',
        description: 'Nested loops print 54321.',
        code: toPikalang('++++++++++[>+++++<-]>+++<+++++[>.-<-]'),
      },
    ],
    transpileToBase: (code) =>
      withSpans(code, /\S+/g, (token) => {
        const command = PIKA_TO_COMMAND[token.toLowerCase()];
        if (!command) throw new Error(`Unknown Pikalang word ${token}.`);
        return command;
      }),
  },
  {
    id: 'spoon',
    name: 'Spoon',
    badge: 'Huffman',
    summary:
      'Spoon encodes Brainfuck commands as Huffman-coded binary sequences. The longest prefix wins.',
    dsaTakeaway:
      'Prefix codes are unambiguous: no code is a prefix of another, so decoding is a tree walk.',
    cheatSheet: [
      {
        command: '1',
        label: 'Increment',
        description: 'The shortest code.',
        trySnippet: toSpoon('+++'),
        displaySnippet: '1',
      },
      {
        command: '010',
        label: 'Move right',
        description: 'Binary code for the pointer move.',
        trySnippet: toSpoon('++>+<'),
        displaySnippet: '010',
      },
      {
        command: '00100',
        label: 'Open loop',
        description: 'The matching close is 0011.',
        trySnippet: toSpoon('+++++[>+++++<-]'),
        displaySnippet: '00100 ... 0011',
      },
      {
        command: '001010',
        label: 'Print',
        description: 'Output the current cell.',
        trySnippet: spoonHi,
        displaySnippet: 'prints HI',
      },
    ],
    examples: [
      {
        id: 'spoon-hi',
        title: 'Print HI',
        description: 'The Brainfuck HI program encoded as Spoon.',
        code: spoonHi,
      },
      {
        id: 'spoon-add',
        title: 'Add 2 + 3',
        description: 'A transfer loop in prefix codes.',
        code: toSpoon('++>+++<[->+<]'),
      },
      {
        id: 'spoon-countdown',
        title: 'Countdown Loop',
        description: 'Nested loops print 54321.',
        code: toSpoon('++++++++++[>+++++<-]>+++<+++++[>.-<-]'),
      },
    ],
    transpileToBase: (code) => {
      const spans: TokenSpan[] = [];
      let baseCode = '';
      let index = 0;
      while (index < code.length) {
        if (code[index] !== '0' && code[index] !== '1') {
          index += 1;
          continue;
        }
        const found = SPOON_CODES.find(([binary]) => code.startsWith(binary, index));
        if (!found) throw new Error(`Unknown Spoon code at ${index}.`);
        const [binary, command] = found;
        if (command) {
          baseCode += command;
          spans.push({ from: index, to: index + binary.length });
        }
        index += binary.length;
      }
      return { baseCode, spanMap: spans };
    },
  },
];

brainfuckCartridge.subCartridges = brainfuckVariants;
