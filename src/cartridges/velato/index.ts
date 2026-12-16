import type { LanguageCartridge } from '../../types/cartridge';
import { VelatoStage } from './VelatoStage';
import { compileVelatoTrace, type VelatoMachineState } from './interpreter';

const triadMath = 'C4 D4 D4 D4 D#4 E4 B4';
const printHi = 'C4 D4 G#4 D4 A4 G4 A4 D4 A4 D4 G#4 G4 D4 C#4 E4 A4';
const octaveReset = 'C4 D4 D4 C5 D5 D5 B5';
const scaleCounter = 'C4 D4 D4 D4 D#4 D4 F4 B4 B4 B4';

export const velatoCartridge: LanguageCartridge<VelatoMachineState> = {
  id: 'velato',
  name: 'Velato',
  category: 'esoteric',
  difficulty: 'intermediate',
  dsaConceptTag: 'Interval Deltas & Stack VM',
  summary:
    'Velato turns a melody into a stack program. The first note is the root, and each later interval from that root selects a command.',
  dsaTakeaway:
    'The note sequence is a token stream, and interval arithmetic is the opcode decoder. A root register plus a stack is enough to make music behave like code.',
  cheatSheet: [
    {
      command: 'first note',
      label: 'Set the root',
      description: 'The first note becomes the reference pitch for every interval.',
      trySnippet: triadMath,
      displaySnippet: 'C4 is the root',
    },
    {
      command: '+2',
      label: 'Push next interval',
      description: 'The next note is data: its interval from the root is pushed.',
      trySnippet: 'C4 D4 D4 B4',
      displaySnippet: 'C4 D4 D4 pushes 2',
    },
    {
      command: '+4',
      label: 'Add',
      description: 'Pop two values and push their sum.',
      trySnippet: triadMath,
      displaySnippet: 'E4 adds',
    },
    {
      command: '+5',
      label: 'Subtract',
      description: 'Pop two values and push the second minus the first.',
      trySnippet: 'C4 D4 D#4 D4 D4 F4 B4',
      displaySnippet: 'F4 subtracts',
    },
    {
      command: '+7',
      label: 'Multiply',
      description: 'Pop two values and push their product.',
      trySnippet: 'C4 D4 D4 D4 D#4 G4 B4',
      displaySnippet: 'G4 multiplies',
    },
    {
      command: '+9',
      label: 'Print character',
      description: 'Pop a value and print it as ASCII.',
      trySnippet: printHi,
      displaySnippet: 'prints HI',
    },
    {
      command: '+11',
      label: 'Print number',
      description: 'Pop a value and print it as a decimal number.',
      trySnippet: triadMath,
      displaySnippet: 'B4 prints the stack top',
    },
    {
      command: '+12',
      label: 'Reset root',
      description: 'Make the current note the new root.',
      trySnippet: octaveReset,
      displaySnippet: 'C5 resets the root',
    },
  ],
  examples: [
    {
      id: 'major-triad',
      title: 'Major Triad Math (2 + 3)',
      description: 'Push 2, push 3, add, then print the number 5.',
      code: triadMath,
    },
    {
      id: 'print-hi',
      title: 'Print "HI" Melody',
      description: 'Build 72 and print H, then rebuild 73 and print I.',
      code: printHi,
    },
    {
      id: 'octave-reset',
      title: 'Octave Reset Demo',
      description: 'C5 is twelve semitones above the root, so it becomes the new root.',
      code: octaveReset,
    },
    {
      id: 'scale-counter',
      title: 'Musical Scale Counter',
      description: 'Push a small interval set, then print the stack top three times.',
      code: scaleCounter,
    },
  ],
  compileTrace: compileVelatoTrace,
  StageComponent: VelatoStage,
};
