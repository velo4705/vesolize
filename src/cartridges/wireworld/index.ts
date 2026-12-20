import type { LanguageCartridge } from '../../types/cartridge';
import { WireWorldStage } from './WireWorldStage';
import { compileWireWorldTrace, type WireWorldMachineState } from './interpreter';

const pulse = `.H#.`;

const diode = `..H#..
.###..
.#....`;

const clock = `.tH#.
#...#
#...#
#...#
.###.`;

const xor = `.H...H.
.#...#.
..#.#..
...##..
...##..
..#.#..
.#...#.
.H...H.`;

export const wireworldCartridge: LanguageCartridge<WireWorldMachineState> = {
  id: 'wireworld',
  name: 'WireWorld',
  category: 'esoteric',
  difficulty: 'beginner',
  dsaConceptTag: 'Cellular Electron Circuits',
  summary:
    'WireWorld is a cellular automaton for electronic circuits. Copper carries electron heads and tails, and a copper cell becomes a head only when one or two neighboring heads excite it.',
  dsaTakeaway:
    'Local rules can implement signal propagation, diodes, clocks, and logic. The grid is the circuit and the update is synchronous.',
  cheatSheet: [
    {
      command: '.',
      label: 'Empty',
      description: 'Nothing here.',
      trySnippet: pulse,
    },
    {
      command: '#',
      label: 'Copper',
      description: 'A conductor. It becomes a head if exactly 1 or 2 of its 8 neighbors are heads.',
      trySnippet: clock,
    },
    {
      command: 'H',
      label: 'Electron head',
      description: 'Always becomes a tail next tick.',
      trySnippet: pulse,
    },
    {
      command: 't',
      label: 'Electron tail',
      description: 'Always becomes copper next tick.',
      trySnippet: pulse,
    },
    {
      command: 'update',
      label: 'Three local rules',
      description: 'H to t, t to #, and # to H only with 1 or 2 head neighbors.',
      trySnippet: clock,
    },
    {
      command: '8 neighbors',
      label: 'Moore neighborhood',
      description: 'All surrounding cells count, including diagonals.',
      trySnippet: xor,
    },
  ],
  examples: [
    {
      id: 'copper-pulse',
      title: 'Copper Wire Pulse',
      description: 'A head travels along a short copper wire.',
      code: pulse,
    },
    {
      id: 'diode',
      title: 'One-Way Diode Gate',
      description: 'A directional copper shape guides an electron.',
      code: diode,
    },
    {
      id: 'clock',
      title: 'Clock Generator Loop',
      description: 'A head and tail circulate around a closed copper ring.',
      code: clock,
    },
    {
      id: 'xor',
      title: 'XOR Logic Gate',
      description: 'Two input traces meet in a symmetric crossover.',
      code: xor,
    },
  ],
  compileTrace: compileWireWorldTrace,
  StageComponent: WireWorldStage,
};
