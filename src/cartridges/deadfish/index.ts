import type { LanguageCartridge, SubCartridge } from '../../types/cartridge';
import { DeadfishStage } from './DeadfishStage';
import {
  compileDeadfishExtendedTrace,
  compileDeadfishTrace,
  type DeadfishMachineState,
} from './interpreter';

export const deadfishCartridge: LanguageCartridge<DeadfishMachineState> = {
  id: 'deadfish',
  name: 'Deadfish',
  category: 'esoteric',
  difficulty: 'beginner',
  dsaConceptTag: 'Accumulators & State Machines',
  summary:
    'Deadfish has one accumulator. The classic dialect has four commands, and the extended dialect adds character output, reset, and halt.',
  dsaTakeaway:
    'A single mutable value plus a command table is enough to make a machine. Parsers, counters, and reducers all use that same shape.',
  cheatSheet: [
    {
      command: 'i',
      label: 'Increment',
      description: 'Add one to the accumulator.',
      trySnippet: 'iiiiio',
    },
    {
      command: 'd',
      label: 'Decrement',
      description: 'Subtract one from the accumulator.',
      trySnippet: 'iiiidddo',
    },
    {
      command: 's',
      label: 'Square',
      description: 'Multiply the accumulator by itself.',
      trySnippet: 'iiiiso',
    },
    {
      command: 'o',
      label: 'Output',
      description: 'Print the accumulator as a decimal number and a newline.',
      trySnippet: 'iiio',
    },
    {
      command: 'reset',
      label: 'Wrap rule',
      description: 'After any command, -1 or 256 becomes 0.',
      trySnippet: 'iiiisso',
    },
  ],
  concepts: [
    {
      id: 'reset-window',
      title: 'The reset window',
      body: 'Deadfish does not use a fixed byte size. After each command, exactly -1 or 256 becomes 0. Other values, including values larger than 256, stay as they are until a later command lands on one of those two numbers.',
    },
  ],
  examples: [
    {
      id: 'count-to-five',
      title: 'Count to Five',
      description: 'Increment five times, then print the accumulator.',
      code: 'iiiiio',
    },
    {
      id: 'square-twice',
      title: 'Square Twice',
      description: 'Start at 3, square it to 9, square again to 81, then print.',
      code: 'iiisso',
    },
    {
      id: 'wrap-at-256',
      title: 'Wrap at 256',
      description: '4 squared is 16, and 16 squared is 256. The wrap rule sends it back to 0.',
      code: 'iiiisso',
    },
    {
      id: 'negative-reset',
      title: 'Negative Reset',
      description: 'Decrementing zero gives -1, which resets to 0 before it is printed.',
      code: 'do',
    },
  ],
  compileTrace: compileDeadfishTrace,
  StageComponent: DeadfishStage,
};

const deadfishVariants: SubCartridge<DeadfishMachineState>[] = [
  {
    id: 'classic',
    name: 'Deadfish (Classic)',
    badge: 'Classic',
    summary: 'The original four-command accumulator: i, d, s, and o.',
    dsaTakeaway: 'One mutable value plus a command table is enough to make a machine.',
    cheatSheet: deadfishCartridge.cheatSheet,
    examples: deadfishCartridge.examples,
  },
  {
    id: 'extended',
    name: 'Deadfish~ (Extended)',
    badge: 'Extended',
    summary:
      'Adds c to print a character, r to reset, and h to halt. The -1 and 256 wrap rule still applies.',
    dsaTakeaway:
      'Extending a command set changes the state machine without changing its accumulator shape.',
    cheatSheet: [
      {
        command: 'i',
        label: 'Increment',
        description: 'Add one.',
        trySnippet: 'iiiiio',
      },
      {
        command: 'd',
        label: 'Decrement',
        description: 'Subtract one.',
        trySnippet: 'iiidddo',
      },
      {
        command: 's',
        label: 'Square',
        description: 'Multiply by itself.',
        trySnippet: 'iiiiso',
      },
      {
        command: 'o',
        label: 'Print number',
        description: 'Print the accumulator and a newline.',
        trySnippet: 'iiio',
      },
      {
        command: 'c',
        label: 'Print character',
        description: 'Print the accumulator as an ASCII character.',
        trySnippet: 'iiiiiiiisich',
        displaySnippet: '8 i, s, i, c, h prints A',
      },
      {
        command: 'r',
        label: 'Reset',
        description: 'Set the accumulator to 0.',
        trySnippet: 'iiiiiriiiiio',
      },
      {
        command: 'h',
        label: 'Halt',
        description: 'Stop the machine.',
        trySnippet: 'iiih',
      },
    ],
    examples: [
      {
        id: 'print-a',
        title: 'Print A with c',
        description: 'Reach 65 and print it as a character.',
        code: 'iiiiiiiisich',
      },
      {
        id: 'square-output',
        title: 'Square and Print',
        description: '3 squared twice is 81.',
        code: 'iiisso',
      },
      {
        id: 'reset-command',
        title: 'Reset Command',
        description: 'Build 5, reset to 0, build 5 again, then print.',
        code: 'iiiiiriiiiio',
      },
      {
        id: 'halt-early',
        title: 'Halt Early',
        description: 'h stops before the rest of the line runs.',
        code: 'iiihiiiiio',
      },
    ],
    compileTrace: compileDeadfishExtendedTrace,
  },
];

deadfishCartridge.subCartridges = deadfishVariants;
