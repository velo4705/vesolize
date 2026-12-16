import type { LanguageCartridge } from '../../types/cartridge';
import { BctStage } from './BctStage';
import { compileBctTrace, type BctMachineState } from './interpreter';

export const bctCartridge: LanguageCartridge<BctMachineState> = {
  id: 'bct',
  name: 'Bitwise Cyclic Tag',
  category: 'esoteric',
  difficulty: 'intermediate',
  dsaConceptTag: 'FIFO Queues & Bit Streams',
  summary:
    'Bitwise Cyclic Tag has two bit queues: a program that repeats forever and a data queue that it edits. Each tick reads one program bit, drops one data bit, and sometimes appends another program bit to the data.',
  dsaTakeaway:
    'A queue is first in, first out. BCT shows how a tiny rule on the front of a queue can produce complex behavior, and why a cyclic pointer is enough to keep the rules going.',
  acceptsInput: true,
  inputLabel: 'Data queue',
  inputPlaceholder: '1011',
  inputHint: 'Initial data bits. Use only 0 and 1.',
  defaultInputOpen: true,
  cheatSheet: [
    {
      command: '0',
      label: 'Drop front bit',
      description: 'Remove the front bit of the data queue.',
      trySnippet: '0',
      tryInput: '11',
    },
    {
      command: '1',
      label: 'Tag the queue',
      description:
        'Keep the front bit. If it is 1, append the next program bit to the back.',
      trySnippet: '10',
      tryInput: '1',
    },
    {
      command: 'program ring',
      label: 'Cyclic pointer',
      description: 'After each tick the pointer moves one bit and wraps at the end.',
      trySnippet: '01',
      tryInput: '101',
    },
    {
      command: 'data queue',
      label: 'FIFO pipe',
      description: 'Bits leave at the front and enter at the back.',
      trySnippet: '0',
      tryInput: '101',
    },
    {
      command: 'halt',
      label: 'Empty queue',
      description: 'The machine stops as soon as the data queue has no bits left.',
      trySnippet: '000',
      tryInput: '111',
    },
  ],
  examples: [
    {
      id: 'drain-queue',
      title: 'Drain Queue',
      description: 'A program of zeros simply removes one data bit per tick.',
      code: '000',
      input: '1110',
    },
    {
      id: 'bit-growth-loop',
      title: 'Bit Growth Loop',
      description:
        'Each 1 command appends another 1 while keeping the front bit, so the queue grows and never empties on its own.',
      code: '11',
      input: '1',
    },
    {
      id: 'oscillating-tag',
      title: 'Oscillating Tag',
      description:
        'The queue length rises and falls as the pointer alternates between a 1 and a 0 command.',
      code: '10',
      input: '1111',
    },
    {
      id: 'self-terminating-stream',
      title: 'Self-Terminating Stream',
      description: 'A mixed program eventually drains the queue and halts.',
      code: '0101',
      input: '10101',
    },
  ],
  compileTrace: compileBctTrace,
  StageComponent: BctStage,
};
