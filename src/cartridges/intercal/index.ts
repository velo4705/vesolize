import type { LanguageCartridge } from '../../types/cartridge';
import { IntercalStage } from './IntercalStage';
import { compileIntercalTrace, type IntercalMachineState } from './interpreter';

const politeAssign = `PLEASE DO .1 <- #4
DO .2 <- #6
DO .1 <- .2
DO READ OUT .1`;

const mingleDemo = `PLEASE DO .1 <- #12
DO .2 <- #9
DO .3 <- $ .1 .2
DO READ OUT .3`;

const selectDemo = `PLEASE DO .1 <- #255
DO .2 <- #170
DO .3 <- ~ .1 .2
DO READ OUT .3`;

const rudeDemo = `DO .1 <- #1
DO .1 <- #2
DO .1 <- #3
DO .1 <- #4
DO GIVE UP`;

const giveUpDemo = `PLEASE DO .1 <- #3
DO READ OUT .1
DO GIVE UP`;

export const intercalCartridge: LanguageCartridge<IntercalMachineState> = {
  id: 'intercal',
  name: 'INTERCAL',
  category: 'esoteric',
  difficulty: 'intermediate',
  dsaConceptTag: 'Politeness Ratio & Bit Interleaving',
  summary:
    "INTERCAL is a deliberately awkward language with 16-bit variables, Roman numeral output, and bit operations. It also enforces a politeness rule: 20% to 33% of statements must say PLEASE.",
  dsaTakeaway:
    'Mingle interleaves bits and select masks them, which are the same bit-gathering ideas used in compression and hashing. The politeness rule is a parser-wide constraint, not a local syntax check.',
  cheatSheet: [
    {
      command: 'PLEASE DO',
      label: 'Politeness',
      description: 'Between one fifth and one third of statements must start with PLEASE.',
      trySnippet: politeAssign,
      displaySnippet: 'PLEASE DO .1 <- #4',
    },
    {
      command: '<-',
      label: 'Assignment',
      description: 'Store a 16-bit value in a .N variable.',
      trySnippet: politeAssign,
      displaySnippet: '.1 <- .2',
    },
    {
      command: '#',
      label: 'Constant',
      description: 'A # prefix makes a numeric constant.',
      trySnippet: politeAssign,
      displaySnippet: '#6',
    },
    {
      command: '$',
      label: 'Mingle',
      description: 'Interleave the bits of two operands into one 16-bit result.',
      trySnippet: mingleDemo,
      displaySnippet: '$ .1 .2',
    },
    {
      command: '~',
      label: 'Select',
      description: 'Keep the bits of the first operand where the mask has 1s.',
      trySnippet: selectDemo,
      displaySnippet: '~ .1 .2',
    },
    {
      command: 'READ OUT',
      label: 'Roman output',
      description: 'Print a variable as Roman numerals.',
      trySnippet: politeAssign,
      displaySnippet: 'READ OUT .1',
    },
    {
      command: 'GIVE UP',
      label: 'Halt',
      description: 'Stop the program.',
      trySnippet: giveUpDemo,
      displaySnippet: 'DO GIVE UP',
    },
  ],
  examples: [
    {
      id: 'polite-assignment',
      title: 'Polite Assignment & Roman Output',
      description: 'One PLEASE among four statements is a 25% politeness ratio. .1 becomes 6 and prints VI.',
      code: politeAssign,
    },
    {
      id: 'mingle',
      title: 'Bitwise Mingle ($) Weaver',
      description: '12 and 9 weave into 0x00E1, or 225, which prints as CCXXV.',
      code: mingleDemo,
    },
    {
      id: 'select',
      title: 'Bitwise Select (~) Mask',
      description: '255 selected by mask 170 keeps the alternating bits, giving 170 and CLXX.',
      code: selectDemo,
    },
    {
      id: 'too-rude',
      title: 'Too Rude Compiler Error Demo',
      description: 'Five statements and zero PLEASE is 0%, below the 20% minimum.',
      code: rudeDemo,
    },
  ],
  compileTrace: compileIntercalTrace,
  StageComponent: IntercalStage,
};
