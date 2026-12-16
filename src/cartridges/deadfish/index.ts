import type { LanguageCartridge } from '../../types/cartridge';
import { DeadfishStage } from './DeadfishStage';
import { compileDeadfishTrace, type DeadfishMachineState } from './interpreter';

export const deadfishCartridge: LanguageCartridge<DeadfishMachineState> = {
  id: 'deadfish',
  name: 'Deadfish',
  category: 'esoteric',
  difficulty: 'beginner',
  dsaConceptTag: 'Accumulators & State Machines',
  summary:
    'Deadfish has one accumulator and four commands. Each command changes the number, and the o command prints it.',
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
