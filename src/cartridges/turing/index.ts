import type { LanguageCartridge } from '../../types/cartridge';
import { TuringStage } from './TuringStage';
import { compileTuringTrace, type TuringMachineState } from './interpreter';

export const turingCartridge: LanguageCartridge<TuringMachineState> = {
  id: 'turing',
  name: 'Turing Machine',
  category: 'low-level',
  difficulty: 'beginner',
  dsaConceptTag: 'Finite State Automata',
  summary:
    'A Turing machine has an unbounded tape, a head, and a finite set of states. Each rule says what to write, which way to move, and which state comes next.',
  dsaTakeaway:
    'The transition table is a finite automaton, and the tape gives it memory. That combination is the standard model for what a computer can compute.',
  cheatSheet: [
    {
      command: 'TAPE:',
      label: 'Initial tape',
      description: 'Symbols placed from cell 0 onward. Use _ for a blank cell.',
      trySnippet: 'TAPE: 1\nSTART: q0\nHALT: qH\nq0 1 -> 0 R qH',
    },
    {
      command: 'START: / HALT:',
      label: 'Initial and halt states',
      description: 'The machine begins in START and stops when it reaches HALT.',
      trySnippet: 'TAPE: 0\nSTART: q0\nHALT: qH\nq0 0 -> 1 S qH',
    },
    {
      command: 'q0 1 -> 0 R q1',
      label: 'A transition',
      description: 'In q0, reading 1: write 0, move right, and enter q1.',
      trySnippet: 'TAPE: 101\nSTART: q0\nHALT: qH\nq0 1 -> 0 R q0\nq0 _ -> _ S qH',
    },
    {
      command: 'L / R / S',
      label: 'Head movement',
      description: 'Move left, move right, or stay on the same cell.',
      trySnippet: 'TAPE: 1\nSTART: q0\nHALT: qH\nq0 1 -> 1 R q1\nq1 _ -> _ L q2\nq2 1 -> 1 S qH',
    },
    {
      command: '_',
      label: 'Blank symbol',
      description: 'A cell that has never been written reads as blank.',
      trySnippet: 'TAPE: 111\nSTART: q0\nHALT: qH\nq0 1 -> 1 R q0\nq0 _ -> _ S qH',
    },
  ],
  examples: [
    {
      id: 'binary-inverter',
      title: 'Binary Inverter (0 ↔ 1)',
      description: 'The head walks right, flipping every bit, then halts on the first blank.',
      code: 'TAPE: 1011\nSTART: q0\nHALT: qHalt\n\nq0 0 -> 1 R q0\nq0 1 -> 0 R q0\nq0 _ -> _ S qHalt',
    },
    {
      id: 'binary-increment',
      title: 'Binary Increment (+1)',
      description: 'Walk to the end, then carry left: 1011 becomes 1100.',
      code: 'TAPE: 1011\nSTART: qRight\nHALT: qHalt\n\nqRight 0 -> 0 R qRight\nqRight 1 -> 1 R qRight\nqRight _ -> _ L qAdd\nqAdd 1 -> 0 L qAdd\nqAdd 0 -> 1 S qHalt\nqAdd _ -> 1 S qHalt',
    },
    {
      id: 'palindrome',
      title: 'Palindrome Checker',
      description:
        'For a 3-cell tape, compare the first and last symbol. Ending in qAccept means palindrome.',
      code: 'TAPE: 101\nSTART: qStart\nHALT: qAccept\n\nqStart 0 -> 0 R qSeek0\nqStart 1 -> 1 R qSeek1\nqSeek0 0 -> 0 R qSeek0\nqSeek0 1 -> 1 R qSeek0\nqSeek0 _ -> _ L qLast0\nqSeek1 0 -> 0 R qSeek1\nqSeek1 1 -> 1 R qSeek1\nqSeek1 _ -> _ L qLast1\nqLast0 0 -> 0 S qAccept\nqLast0 1 -> 1 S qReject\nqLast1 0 -> 0 S qReject\nqLast1 1 -> 1 S qAccept',
    },
    {
      id: 'unary-addition',
      title: 'Unary Addition',
      description: 'Turn the + separator into a 1, then erase one 1 at the end. 111+11 becomes 11111.',
      code: 'TAPE: 111+11\nSTART: qSeekPlus\nHALT: qHalt\n\nqSeekPlus 1 -> 1 R qSeekPlus\nqSeekPlus + -> 1 R qSeekEnd\nqSeekEnd 1 -> 1 R qSeekEnd\nqSeekEnd _ -> _ L qErase\nqErase 1 -> _ S qHalt',
    },
  ],
  compileTrace: compileTuringTrace,
  StageComponent: TuringStage,
};
