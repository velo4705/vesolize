import type { LanguageCartridge } from '../../types/cartridge';
import { BtreeStage } from './BtreeStage';
import { compileBTreeTrace, type BTreeMachineState } from './interpreter';

const firstSplit = `INSERT 10
INSERT 20
INSERT 30
INSERT 40`;

const rootSplit = `INSERT 10
INSERT 20
INSERT 30
INSERT 40
INSERT 50
INSERT 60
INSERT 70
INSERT 80
INSERT 90
INSERT 100`;

const rangeLeaves = `INSERT 10
INSERT 20
INSERT 30
INSERT 40
INSERT 50
INSERT 60
FIND 50`;

const lookup = `INSERT 10
INSERT 20
INSERT 30
INSERT 40
INSERT 50
INSERT 60
INSERT 70
INSERT 80
FIND 35
FIND 70`;

export const btreeCartridge: LanguageCartridge<BTreeMachineState> = {
  id: 'btree',
  name: 'B+ Tree Index',
  category: 'low-level',
  difficulty: 'intermediate',
  dsaConceptTag: 'Balanced Search Trees & Node Splits',
  summary:
    'A B+ tree keeps sorted keys in a balanced hierarchy. Internal nodes route by separator keys, and leaves hold the data and link to the next leaf for range scans.',
  dsaTakeaway:
    'Splits keep every root-to-leaf path the same height. Internal separators are routing hints, while the linked leaves make ordered range queries linear.',
  cheatSheet: [
    {
      command: 'INSERT 10',
      label: 'Insert a key',
      description: 'Search to a leaf, insert in sorted order, then split if it overflows.',
      trySnippet: firstSplit,
      displaySnippet: 'INSERT 10',
    },
    {
      command: 'FIND 35',
      label: 'Look up a key',
      description: 'Walk the routing keys to a leaf and check its bucket.',
      trySnippet: lookup,
      displaySnippet: 'FIND 35',
    },
    {
      command: 'order 4',
      label: 'Capacity',
      description: 'At most 3 keys per node, so the fourth key causes a split.',
      trySnippet: firstSplit,
      displaySnippet: '4 keys overflow',
    },
    {
      command: 'leaf split',
      label: 'Promote a separator',
      description: 'A leaf splits in half and its first right key moves up as a separator.',
      trySnippet: firstSplit,
      displaySnippet: '10 20 | 30 40 -> root 30',
    },
    {
      command: 'root split',
      label: 'A new level',
      description: 'When the root overflows, a new root is created above it.',
      trySnippet: rootSplit,
      displaySnippet: '10 inserts',
    },
    {
      command: 'next leaf',
      label: 'Range-linked leaves',
      description: 'Leaves form a horizontal chain for ordered scans.',
      trySnippet: rangeLeaves,
      displaySnippet: 'FIND 50 after inserts',
    },
  ],
  examples: [
    {
      id: 'first-split',
      title: 'Sequential Insert & First Split',
      description: 'The fourth insert overflows a leaf and promotes 30.',
      code: firstSplit,
    },
    {
      id: 'root-split',
      title: 'Multi-Level Root Split',
      description: 'Ten sequential inserts create a new root and a three-level tree.',
      code: rootSplit,
    },
    {
      id: 'range-leaves',
      title: 'Range-Linked Leaf Traversal',
      description: 'Six inserts create linked leaves. FIND 50 lands in the middle leaf.',
      code: rangeLeaves,
    },
    {
      id: 'lookup-path',
      title: 'Key Lookup Path (FIND)',
      description: 'FIND 35 misses, then FIND 70 follows the separators to a hit.',
      code: lookup,
    },
  ],
  compileTrace: compileBTreeTrace,
  StageComponent: BtreeStage,
};
