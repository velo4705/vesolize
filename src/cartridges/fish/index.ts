import type { LanguageCartridge } from '../../types/cartridge';
import { FishStage } from './FishStage';
import { compileFishTrace, type FishMachineState } from './interpreter';

const mirror = `>/\\
 \\;`;

const stackReverse = '>12345rlnn;';
const register = '>7&n&n;';
const printFish = '>8a*a-o8a*7-o8a*3+o8a*8-o;';

export const fishCartridge: LanguageCartridge<FishMachineState> = {
  id: 'fish',
  name: '><> (Fish)',
  category: 'esoteric',
  difficulty: 'intermediate',
  dsaConceptTag: '2D Swimming IP & Multi-Register Stacks',
  summary:
    '><> is a 2D ocean where a fish swims through instructions. The stack holds numbers, a register holds one extra value, and direction changes steer the cursor.',
  dsaTakeaway:
    'A 2D instruction pointer turns a grid into a control-flow graph. The stack supplies data, and the register is a one-slot side channel.',
  cheatSheet: [
    {
      command: '> < ^ v',
      label: 'Swim',
      description: 'Set the direction of the instruction pointer.',
      trySnippet: mirror,
      displaySnippet: '> < ^ v',
    },
    {
      command: '/ \\',
      label: 'Mirrors',
      description: 'Reflect the fish along a diagonal.',
      trySnippet: mirror,
      displaySnippet: '/ \\',
    },
    {
      command: '0-9 a-f',
      label: 'Push hex',
      description: 'Push a hexadecimal digit.',
      trySnippet: printFish,
      displaySnippet: '8 a *',
    },
    {
      command: '+ - *',
      label: 'Arithmetic',
      description: 'Pop two numbers and push the result.',
      trySnippet: printFish,
      displaySnippet: 'a *',
    },
    {
      command: ': ~ $ r l',
      label: 'Stack words',
      description: 'DUP, SWAP, ROT, reverse, and length.',
      trySnippet: stackReverse,
      displaySnippet: 'r l',
    },
    {
      command: '&',
      label: 'Register',
      description: 'Swap the register with the top of the stack.',
      trySnippet: register,
      displaySnippet: '7 & n & n',
    },
    {
      command: '? _ | #',
      label: 'Control',
      description: 'Conditional skip, horizontal/vertical if, and bridge.',
      trySnippet: '>0?.1;',
      displaySnippet: '? pops and skips on 0',
    },
    {
      command: 'n o ;',
      label: 'Output and halt',
      description: 'Print a number, print a character, or stop.',
      trySnippet: printFish,
      displaySnippet: 'o ;',
    },
  ],
  examples: [
    {
      id: 'mirror-loop',
      title: 'Mirror Loop (`/` & `\\`)',
      description: 'Mirrors bend the fish through a bounce before ; halts.',
      code: mirror,
    },
    {
      id: 'stack-reverse',
      title: 'Stack Reverse & Length (`r` & `l`)',
      description: 'Reverse 1..5, push the length 5, then print 5 and 1.',
      code: stackReverse,
    },
    {
      id: 'register',
      title: 'Register Hide-and-Seek (`&`)',
      description: 'The register swaps with the stack top twice.',
      code: register,
    },
    {
      id: 'print-fish',
      title: 'Print "FISH"',
      description: 'Arithmetic builds each ASCII code before o prints it.',
      code: printFish,
    },
  ],
  compileTrace: compileFishTrace,
  StageComponent: FishStage,
};
