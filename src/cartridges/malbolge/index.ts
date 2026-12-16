import type { LanguageCartridge } from '../../types/cartridge';
import { MalbolgeStage } from './MalbolgeStage';
import { compileMalbolgeTrace, type MalbolgeMachineState } from './interpreter';

const printHi = `''B$@"]!<54XE`;
const crazyDemo = '>P';
const scrambleDemo = "'P";
const helloWorld = `(=<` + '`' + `#9]~6ZY32Vx/4Rs+0No-&Jk)"Fh}|Bcy?` + '`' + `=*z]Kw%oG4UUS0/@-ejc(:'8dc`;

export const malbolgeCartridge: LanguageCartridge<MalbolgeMachineState> = {
  id: 'malbolge',
  name: 'Malbolge',
  category: 'esoteric',
  difficulty: 'mind-bending',
  dsaConceptTag: 'Ternary ALU & Self-Modifying Code',
  summary:
    'Malbolge is a self-modifying ternary machine. Every instruction is decoded from its own memory cell, then that cell is enciphered, so the program rewrites itself as it runs.',
  dsaTakeaway:
    'Self-modifying code makes the program and the data the same structure. Ternary arithmetic and a substitution cipher turn a tiny instruction set into a machine that is hard to predict by hand.',
  acceptsInput: true,
  inputLabel: 'Input',
  inputPlaceholder: 'Characters for the in instruction',
  inputHint: 'The in opcode reads one character from this buffer.',
  cheatSheet: [
    {
      command: 'crz',
      label: 'Crazy trit operation',
      description: 'Combine A with mem[D] one trit at a time, then store the result in both.',
      trySnippet: crazyDemo,
      displaySnippet: '>P',
    },
    {
      command: 'rotr',
      label: 'Rotate mem[D]',
      description: 'Rotate the ternary digits of mem[D] right and copy the result to A.',
      trySnippet: scrambleDemo,
      displaySnippet: "'P",
    },
    {
      command: 'out',
      label: 'Print A',
      description: 'Output A modulo 256 as a character.',
      trySnippet: printHi,
      displaySnippet: '13-byte program that prints Hi',
    },
    {
      command: 'encipher',
      label: 'Mutate the instruction',
      description: 'After each step, the executed cell is replaced through the 94-character cipher.',
      trySnippet: crazyDemo,
      displaySnippet: '>P',
    },
    {
      command: 'halt',
      label: 'Stop',
      description: 'The halt opcode returns before enciphering or incrementing.',
      trySnippet: 'Q',
      displaySnippet: 'Q',
    },
  ],
  examples: [
    {
      id: 'print-hi',
      title: 'Print Hi (Pre-encoded)',
      description: 'A short pre-encoded program that prints Hi in fourteen machine steps.',
      code: printHi,
    },
    {
      id: 'crazy-math',
      title: 'Crazy (crz) Trit Math',
      description:
        'The first cell decodes to crz. Scrub to step 1 to see A combine with mem[D] trit by trit.',
      code: crazyDemo,
    },
    {
      id: 'self-scramble',
      title: 'Self-Scrambling Instruction Demo',
      description:
        'The first instruction rotates mem[0], writes it back, then the cell is enciphered before halt.',
      code: scrambleDemo,
    },
    {
      id: 'classic-hello',
      title: 'Classic Hello World Snippet',
      description: 'The 64-character classic Malbolge Hello World program.',
      code: helloWorld,
    },
  ],
  compileTrace: compileMalbolgeTrace,
  StageComponent: MalbolgeStage,
};
