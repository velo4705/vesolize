import type { LanguageCartridge } from '../../types/cartridge';
import { CuckooStage } from './CuckooStage';
import { compileCuckooTrace, type CuckooMachineState } from './interpreter';

const lookup = `INSERT "cat"
LOOKUP "cat"`;

const singleKick = Array.from({ length: 9 }, (_, index) => `INSERT "k${index}"`).join('\n');
const multiHop = Array.from({ length: 14 }, (_, index) => `INSERT "k${index}"`).join('\n');
const cycle = Array.from({ length: 14 }, (_, index) => `INSERT "k${index + 1}"`).join('\n');

export const cuckooCartridge: LanguageCartridge<CuckooMachineState> = {
  id: 'cuckoo',
  name: 'Cuckoo Hash Table',
  category: 'low-level',
  difficulty: 'intermediate',
  dsaConceptTag: 'Dual-Table Hashing & Eviction Cycles',
  summary:
    'Cuckoo hashing gives O(1) lookup by allowing two possible homes per key. On a collision, the existing key is kicked to its alternate table, sometimes cascading.',
  dsaTakeaway:
    'Two hash functions and eviction trade insertion complexity for constant-time lookup. Cycles are possible when the table is too full, so a rehash with new functions is the escape hatch.',
  cheatSheet: [
    {
      command: 'INSERT "cat"',
      label: 'Insert',
      description: 'Place in T1, or kick the occupant to T2.',
      trySnippet: lookup,
    },
    {
      command: 'LOOKUP "cat"',
      label: 'Lookup',
      description: 'Check exactly two slots: h1 and h2.',
      trySnippet: lookup,
    },
    {
      command: 'DELETE "cat"',
      label: 'Delete',
      description: 'Remove from whichever table holds it.',
      trySnippet: `INSERT "cat"\nDELETE "cat"\nLOOKUP "cat"`,
    },
    {
      command: 'h1 / h2',
      label: 'Two homes',
      description: 'Each key gets one slot in each table.',
      trySnippet: lookup,
    },
    {
      command: 'kick-out',
      label: 'Eviction',
      description: 'The old key moves to its other table.',
      trySnippet: singleKick,
    },
    {
      command: 'cycle',
      label: 'Rehash needed',
      description: 'A key revisits the same table and slot state.',
      trySnippet: cycle,
    },
    {
      command: 'load factor',
      label: 'Occupancy',
      description: 'Higher load makes cycles more likely.',
      trySnippet: multiHop,
    },
  ],
  examples: [
    {
      id: 'lookup',
      title: 'Collision-Free O(1) Lookup',
      description: 'Cat has one slot in each table, and lookup checks both.',
      code: lookup,
    },
    {
      id: 'single-kick',
      title: 'Single Cuckoo Kick-Out',
      description: 'The ninth insert collides in T1 and kicks its occupant to T2.',
      code: singleKick,
    },
    {
      id: 'multi-hop',
      title: 'Multi-Hop Eviction Chain',
      description: 'Kicks bounce between tables for several steps before the state repeats.',
      code: multiHop,
    },
    {
      id: 'cycle',
      title: 'Cycle Detection (Rehash Needed)',
      description: 'The eviction chain returns to a seen state, so the table is restored and flagged.',
      code: cycle,
    },
  ],
  compileTrace: compileCuckooTrace,
  StageComponent: CuckooStage,
};
