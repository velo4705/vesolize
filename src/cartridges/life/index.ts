import type { LanguageCartridge } from '../../types/cartridge';
import { LifeStage } from './LifeStage';
import { compileLifeTrace, type LifeMachineState } from './interpreter';

const blinker = `.....
..O..
..O..
..O..
.....`;

const glider = `.O.
..O
OOO`;

const toadBeacon = `......
..OOO.
.OOO..
......
.OO...
.O....
....O.
...OO.`;

const rPentomino = `.OO
OO.
.O.`;

export const lifeCartridge: LanguageCartridge<LifeMachineState> = {
  id: 'life',
  name: 'Game of Life',
  category: 'esoteric',
  difficulty: 'beginner',
  featuredRank: 3,
  dsaConceptTag: '2D Cellular Automata',
  summary:
    "Conway's Game of Life is a grid of cells that live or die together each generation. A cell's next state depends only on how many of its eight neighbours are alive.",
  dsaTakeaway:
    'A cellular automaton is a 2D array plus a local rule applied everywhere at once. The same pattern of simultaneous updates appears in image filters, simulations, and dynamic programming grids.',
  cheatSheet: [
    {
      command: 'O or #',
      label: 'Alive cell',
      description: 'Any of O, o, #, or * counts as alive in ASCII mode.',
      trySnippet: glider,
    },
    {
      command: '.',
      label: 'Dead cell',
      description: 'A dot or space is dead.',
      trySnippet: blinker,
    },
    {
      command: 'x = 3, y = 3',
      label: 'RLE header',
      description: 'Paste an RLE pattern with o for alive, b for dead, $ for a new row, and ! to end.',
      trySnippet: 'x = 3, y = 3, rule = B3/S23\nbo$2bo$3o!',
    },
    {
      command: 'B3/S23',
      label: 'The rule',
      description: 'A dead cell is born with 3 neighbours. A live cell survives with 2 or 3.',
      trySnippet: rPentomino,
    },
    {
      command: 'hover',
      label: 'Neighbour inspector',
      description: 'The stage shows a cell, its state, and its eight neighbours.',
      trySnippet: blinker,
    },
  ],
  examples: [
    {
      id: 'blinker',
      title: 'Blinker Oscillator',
      description: 'Three cells in a row flip between horizontal and vertical every generation.',
      code: blinker,
    },
    {
      id: 'glider',
      title: 'Glider Spaceship',
      description: 'A five-cell pattern that recreates itself one cell diagonally away every four generations.',
      code: glider,
    },
    {
      id: 'toad-beacon',
      title: 'Toad & Beacon',
      description: 'Two oscillators with different periods share the same grid.',
      code: toadBeacon,
    },
    {
      id: 'r-pentomino',
      title: 'R-Pentomino Chaos',
      description: 'Five cells produce a long, messy explosion before eventually settling.',
      code: rPentomino,
    },
  ],
  compileTrace: compileLifeTrace,
  StageComponent: LifeStage,
};
