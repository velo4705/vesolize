import type { LanguageCartridge } from '../../types/cartridge';
import { WierdStage } from './WierdStage';
import { compileWierdTrace, type WierdMachineState } from './interpreter';

const pushAdd = `##..
..#.
.##.`;

const uTurn = `.##.
...#`;

const branch = `....
###.
.#..`;

const loop = `###
#.#
###`;

export const wierdCartridge: LanguageCartridge<WierdMachineState> = {
  id: 'wierd',
  name: 'Wierd',
  category: 'esoteric',
  difficulty: 'mind-bending',
  dsaConceptTag: 'Geometric Turn-Angle Opcodes',
  summary:
    'Wierd draws programs as # paths. The pointer follows the track, and the angle of each bend selects an instruction.',
  dsaTakeaway:
    'Geometry can be an instruction set. The turn angle is a tiny opcode, and the path itself is the control-flow graph.',
  cheatSheet: [
    {
      command: '#',
      label: 'Path cell',
      description: 'Only connected # cells are part of the program.',
      trySnippet: pushAdd,
    },
    {
      command: '0°',
      label: 'Straight',
      description: 'A straight path is a no-op.',
      trySnippet: loop,
      displaySnippet: 'straight',
    },
    {
      command: '45°',
      label: 'Push 1',
      description: 'Either 45 degree bend pushes 1.',
      trySnippet: pushAdd,
      displaySnippet: '45 degrees',
    },
    {
      command: '90° right',
      label: 'ADD',
      description: 'Pop two values and push their sum.',
      trySnippet: pushAdd,
      displaySnippet: '90 right',
    },
    {
      command: '90° left',
      label: 'SUB',
      description: 'Pop two values and push the second minus the first.',
      trySnippet: pushAdd,
      displaySnippet: '90 left',
    },
    {
      command: '135°',
      label: 'Conditional branch',
      description: 'Pop the top. If it is 0, halt the branch.',
      trySnippet: branch,
      displaySnippet: '135 degrees',
    },
    {
      command: '180°',
      label: 'U-turn output',
      description: 'Print the top value and halt.',
      trySnippet: uTurn,
      displaySnippet: '180 degrees',
    },
  ],
  examples: [
    {
      id: 'push-add',
      title: '45° Push & 90° Add (1 + 1)',
      description: 'Two 45 degree bends push 1 twice, then a right turn adds them.',
      code: pushAdd,
    },
    {
      id: 'u-turn',
      title: '180° U-Turn Output',
      description: 'A 45 degree push, then a dead end prints the top value.',
      code: uTurn,
    },
    {
      id: 'conditional',
      title: '135° Conditional Corner',
      description: 'The 135 degree turn pops an empty stack as 0 and halts.',
      code: branch,
    },
    {
      id: 'loop',
      title: 'Geometric Loop Track',
      description: 'A closed square of # cells repeats until the loop guard detects the cycle.',
      code: loop,
    },
  ],
  compileTrace: compileWierdTrace,
  StageComponent: WierdStage,
};
