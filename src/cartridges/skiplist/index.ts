import type { LanguageCartridge } from '../../types/cartridge';
import { SkipListStage } from './SkipListStage';
import { compileSkipListTrace, type SkipListMachineState } from './interpreter';

const build = `INSERT 10
INSERT 20
INSERT 30
INSERT 40
INSERT 50
INSERT 60
INSERT 70
INSERT 80`;

const fastSearch = `${build}
SEARCH 60`;

const miss = `${build}
SEARCH 65`;

const range = `${build}
SEARCH 20
SEARCH 50`;

export const skiplistCartridge: LanguageCartridge<SkipListMachineState> = {
  id: 'skiplist',
  name: 'Skip List Index',
  category: 'low-level',
  difficulty: 'intermediate',
  dsaConceptTag: 'Multi-Level Probabilistic Linked Lists',
  summary:
    'A skip list is a sorted linked list with express lanes above it. Searching races right on high levels and drops when the next key is too large.',
  dsaTakeaway:
    'Layered linked lists trade extra pointers for faster search, with expected O(log n) behavior. Deterministic tower heights keep traces reproducible.',
  cheatSheet: [
    {
      command: 'INSERT 10',
      label: 'Insert a key',
      description: 'Find predecessors at every level, then link a new tower.',
      trySnippet: build,
      displaySnippet: 'INSERT 10',
    },
    {
      command: 'SEARCH 60',
      label: 'Search a key',
      description: 'Move right while the next key is smaller, then drop a level.',
      trySnippet: fastSearch,
      displaySnippet: 'SEARCH 60',
    },
    {
      command: 'tower height',
      label: 'Deterministic levels',
      description: 'A hash of the key picks a height from 1 to 4.',
      trySnippet: build,
      displaySnippet: 'height 1 to 4',
    },
    {
      command: 'L0',
      label: 'Base list',
      description: 'Level 0 contains every key in sorted order.',
      trySnippet: range,
      displaySnippet: 'sorted walk',
    },
    {
      command: 'drop',
      label: 'Descend when overshot',
      description: 'If the next key is too large, go down one level.',
      trySnippet: miss,
      displaySnippet: 'SEARCH 65',
    },
    {
      command: 'H',
      label: 'Head sentinel',
      description: 'Every level starts at the head node.',
      trySnippet: build,
    },
  ],
  examples: [
    {
      id: 'build-index',
      title: 'Build 4-Level Express Index',
      description: 'Insert eight keys and watch the deterministic towers stack up.',
      code: build,
    },
    {
      id: 'fast-search',
      title: 'Fast Express Search (SEARCH)',
      description: 'Search 60 using the upper lanes before dropping to Level 0.',
      code: fastSearch,
    },
    {
      id: 'miss',
      title: 'Miss & Boundary Drop',
      description: 'Search 65, overshoot, drop levels, and confirm the miss.',
      code: miss,
    },
    {
      id: 'range-walk',
      title: 'Sorted Range Walk (Level 0)',
      description: 'Two searches show the sorted base list moving left to right.',
      code: range,
    },
  ],
  compileTrace: compileSkipListTrace,
  StageComponent: SkipListStage,
};
