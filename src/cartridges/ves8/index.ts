import type { LanguageCartridge } from '../../types/cartridge';
import { Ves8Stage } from './Ves8Stage';
import { compileVes8Trace, type Ves8MachineState } from './interpreter';

export const ves8Cartridge: LanguageCartridge<Ves8MachineState> = {
  id: 'ves8',
  name: 'VES-8 Assembly',
  category: 'low-level',
  difficulty: 'intermediate',
  dsaConceptTag: 'Registers, Memory & Control Flow',
  summary:
    'VES-8 Assembly is a small 8-bit machine with one accumulator, 256 bytes of memory, a program counter, and three flags. Instructions load, store, add, subtract, compare, branch, print, and halt.',
  dsaTakeaway:
    'Registers hold the working values, memory holds everything else, and flags turn arithmetic into decisions. That is the core of a CPU.',
  cheatSheet: [
    {
      command: 'LDA #n',
      label: 'Load a value',
      description: 'Copy an immediate value into the accumulator.',
      trySnippet: 'LDA #7\nOUTN\nHLT',
    },
    {
      command: 'ADD / SUB',
      label: 'Arithmetic',
      description: 'Add or subtract an immediate value or a memory byte.',
      trySnippet: 'LDA #5\nADD #3\nOUTN\nHLT',
    },
    {
      command: 'STA / LDA addr',
      label: 'Memory round trip',
      description: 'Store the accumulator at an address, then load it back.',
      trySnippet: 'LDA #65\nSTA 128\nLDA 128\nOUT\nHLT',
    },
    {
      command: 'JMP / JZ / JNZ',
      label: 'Control flow',
      description: 'Jump unconditionally or based on the zero flag.',
      trySnippet: 'LDA #3\nloop:\n  OUTN\n  SUB #1\n  JNZ loop\n  HLT',
    },
    {
      command: 'JC',
      label: 'Carry branch',
      description: 'Jump when the last operation carried or borrowed.',
      trySnippet: 'LDA #255\nADD #1\nJC hit\nOUTN\nHLT\nhit:\n  LDA #99\n  OUTN\n  HLT',
    },
    {
      command: 'OUT / OUTN',
      label: 'Print',
      description: 'Print the accumulator as a character or a decimal number.',
      trySnippet: 'LDA #65\nOUT\nHLT',
    },
  ],
  concepts: [
    {
      id: 'flags',
      title: 'Reading the flags',
      body: 'Z turns on when a result is zero. N turns on when bit 7 is set. C turns on after a carry or borrow. JZ, JNZ, and JC read those flags to decide where execution goes next.',
    },
  ],
  examples: [
    {
      id: 'add-two',
      title: 'Add Two Numbers',
      description: 'Load 5, add 3, print the result as a number, and halt.',
      code: 'LDA #5\nADD #3\nOUTN\nHLT',
    },
    {
      id: 'countdown',
      title: 'Countdown Loop',
      description:
        'The label loop marks the body. SUB sets the zero flag when A reaches 0, so JNZ stops repeating.',
      code: 'LDA #5\nloop:\n  OUTN\n  SUB #1\n  JNZ loop\n  HLT',
    },
    {
      id: 'memory-round-trip',
      title: 'Memory Round Trip',
      description:
        'Store the ASCII code for A at address 128, load it back, then print it as a character.',
      code: 'LDA #65\nSTA 128\nLDA 128\nOUT\nHLT',
    },
    {
      id: 'carry-branch',
      title: 'Carry Branch',
      description:
        '255 plus 1 wraps to 0 and turns on carry. JC takes the hit branch, which prints 99.',
      code: 'LDA #255\nADD #1\nJC hit\nOUTN\nHLT\nhit:\n  LDA #99\n  OUTN\n  HLT',
    },
  ],
  compileTrace: compileVes8Trace,
  StageComponent: Ves8Stage,
};
