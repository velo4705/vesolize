import type { LanguageCartridge, SubCartridge } from '../../types/cartridge';
import { SubleqStage } from './SubleqStage';
import {
  compileAddleqTrace,
  compileSubleqTrace,
  type SubleqMachineState,
} from './interpreter';

export const subleqCartridge: LanguageCartridge<SubleqMachineState> = {
  id: 'subleq',
  name: 'OISC',
  category: 'low-level',
  difficulty: 'intermediate',
  dsaConceptTag: 'Memory Arrays & Program Counters',
  summary:
    'OISC is a one-instruction computer family. Subleq subtracts, Addleq adds, and both branch on a non-positive result.',
  dsaTakeaway:
    'Code and data share the same array, and a program counter decides what runs next. That is a small version of the fetch, decode, execute cycle inside a CPU.',
  acceptsInput: true,
  inputHint: 'A value of -1 in the a slot reads one character from this buffer.',
  cheatSheet: [
    {
      command: 'a b c',
      label: 'Subtract and branch',
      description: 'mem[b] = mem[b] - mem[a]. If the result is zero or negative, jump to c.',
      trySnippet: '6 7 3 7 -1 -1 3 68',
    },
    {
      command: 'b = -1',
      label: 'Output',
      description: 'Print mem[a] as a character. A negative c halts after the print.',
      trySnippet: '6 -1 -1 0 0 0 72',
    },
    {
      command: 'a = -1',
      label: 'Input',
      description: 'Read one input character into mem[b].',
      trySnippet: '-1 6 3 6 -1 -1',
    },
    {
      command: 'c < 0',
      label: 'Halt',
      description: 'A negative c stops the machine after the instruction executes.',
      trySnippet: '6 -1 -1 0 0 0 72',
    },
    {
      command: 'memory',
      label: 'Shared storage',
      description: 'Instructions and data live in the same address space.',
      trySnippet: '6 7 3 7 -1 -1 -3 62',
    },
  ],
  concepts: [
    {
      id: 'subtract-everything',
      title: 'Why subtraction is enough',
      body: 'Subleq has no separate add, compare, or jump instruction. Subtracting a negative number adds it, and a result at or below zero doubles as a branch condition. Repeating that one operation is enough to build a computer.',
    },
  ],
  examples: [
    {
      id: 'say-hi',
      title: 'Say Hi',
      description:
        'Two output instructions print two data cells. The second instruction has c = -1, so it halts.',
      code: '6 -1 3 7 -1 -1 72 105',
    },
    {
      id: 'print-a',
      title: 'Print A by Subtraction',
      description:
        '68 minus 3 is 65, the ASCII code for A. The next instruction prints that cell.',
      code: '6 7 3 7 -1 -1 3 68',
    },
    {
      id: 'branch-when-zero',
      title: 'Branch When Zero',
      description:
        '5 minus 5 is 0, so the program jumps to c = 6 and prints N instead of P.',
      code: '12 13 6 14 -1 -1 15 -1 -1 0 0 0 5 5 80 78',
    },
    {
      id: 'subtract-negative',
      title: 'Subtract a Negative',
      description:
        'Subtracting -3 from 62 is the same as adding 3. The result is 65, which prints as A.',
      code: '6 7 3 7 -1 -1 -3 62',
    },
  ],
  compileTrace: compileSubleqTrace,
  StageComponent: SubleqStage,
};

const oiscVariants: SubCartridge<SubleqMachineState>[] = [
  {
    id: 'subleq',
    name: 'Subleq (Subtract & Branch)',
    badge: 'Classic',
    summary:
      'Subleq subtracts mem[a] from mem[b]. A non-positive result branches to c.',
    dsaTakeaway: subleqCartridge.dsaTakeaway,
    cheatSheet: subleqCartridge.cheatSheet,
    examples: subleqCartridge.examples,
  },
  {
    id: 'addleq',
    name: 'Addleq (Add & Branch)',
    badge: 'Add',
    summary:
      'Addleq adds mem[a] to mem[b]. A non-positive result branches to c, and negative addresses still handle I/O.',
    dsaTakeaway:
      'Changing one arithmetic operation changes the whole machine, but the fetch, decode, branch shape stays the same.',
    cheatSheet: [
      {
        command: 'a b c',
        label: 'Add and branch',
        description: 'mem[b] = mem[b] + mem[a]. If the result is zero or negative, jump to c.',
        trySnippet: '6 7 3 7 -1 -1 3 62',
      },
      {
        command: 'b = -1',
        label: 'Output',
        description: 'Print mem[a] as a character. A negative c halts after the print.',
        trySnippet: '6 -1 -1 0 0 0 72',
      },
      {
        command: 'c < 0',
        label: 'Halt',
        description: 'A negative c stops the machine after the instruction executes.',
        trySnippet: '6 -1 -1 0 0 0 72',
      },
      {
        command: 'memory',
        label: 'Shared storage',
        description: 'Instructions and data live in the same address space.',
        trySnippet: '12 13 6 14 -1 -1 15 -1 -1 0 0 0 -5 5 80 78',
      },
    ],
    examples: [
      {
        id: 'add-print-a',
        title: 'Print A by Addition',
        description: '62 plus 3 is 65, the ASCII code for A.',
        code: '6 7 3 7 -1 -1 3 62',
      },
      {
        id: 'add-branch',
        title: 'Branch When Non-Positive',
        description: '5 plus -5 is 0, so the program jumps to c = 6 and prints N.',
        code: '12 13 6 14 -1 -1 15 -1 -1 0 0 0 -5 5 80 78',
      },
      {
        id: 'add-output',
        title: 'Add and Output',
        description: '65 plus 1 prints B.',
        code: '6 7 3 7 -1 -1 65 1',
      },
    ],
    compileTrace: compileAddleqTrace,
  },
];

subleqCartridge.subCartridges = oiscVariants;
