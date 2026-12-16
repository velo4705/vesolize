import type { LanguageCartridge } from '../../types/cartridge';
import { OrcaStage } from './OrcaStage';
import { compileOrcaTrace, type OrcaMachineState } from './interpreter';

const adder = `.3.
4+.
...`;
const counter = 'C.;';

export const orcaCartridge: LanguageCartridge<OrcaMachineState> = {
  id: 'orca',
  name: 'ORCA',
  category: 'esoteric',
  difficulty: 'intermediate',
  dsaConceptTag: 'Spatial Grid & Signal Propagation',
  summary:
    'ORCA is a 2D livecoding grid. Every frame scans the grid and lets operators read and write their neighbours, so signals travel through space instead of a call stack.',
  dsaTakeaway:
    'A frame is a sweep over a 2D array with local reads and writes. Movement, clocks, counters, and arithmetic are all neighbour updates, the same pattern used by cellular automata and dataflow systems.',
  cheatSheet: [
    {
      command: 'D',
      label: 'Clock divider',
      description: 'Emits a * bang to the east every other frame.',
      trySnippet: 'D.',
      displaySnippet: 'D.',
    },
    {
      command: 'E W N S',
      label: 'Moving letters',
      description: 'Walk one cell in the named direction each frame.',
      trySnippet: 'E.......',
      displaySnippet: 'E.......',
    },
    {
      command: 'C',
      label: 'Frame counter',
      description: 'Writes the last digit of the frame number to the east.',
      trySnippet: counter,
      displaySnippet: 'C.;',
    },
    {
      command: '+',
      label: 'Grid adder',
      description: 'Adds west and north, then writes the result south.',
      trySnippet: adder,
      displaySnippet: '.3.\n4+.\n...',
    },
    {
      command: 'G',
      label: 'Generator',
      description: 'Emits a * bang to the east every third frame.',
      trySnippet: 'G.',
      displaySnippet: 'G.',
    },
    {
      command: ';',
      label: 'Print note',
      description: 'Prints the character to its west.',
      trySnippet: counter,
      displaySnippet: 'C.; prints 0, 1, 2...',
    },
  ],
  examples: [
    {
      id: 'clock-pulse',
      title: 'Clock Pulse (D + *)',
      description: 'The D operator toggles a bang into the cell to its right every other frame.',
      code: 'D.',
    },
    {
      id: 'walking-letter',
      title: 'Walking Letter (E)',
      description: 'The E glyph moves one cell east per frame until it reaches the edge.',
      code: 'E.......',
    },
    {
      id: 'grid-adder',
      title: 'Grid Adder (+)',
      description: 'The + reads 4 from the west and 3 from the north, then writes 7 to the south.',
      code: adder,
    },
    {
      id: 'counter-synth',
      title: 'Counter Synthesizer (C)',
      description: 'C writes the frame digit east, then the semicolon prints it.',
      code: counter,
    },
  ],
  compileTrace: compileOrcaTrace,
  StageComponent: OrcaStage,
};
