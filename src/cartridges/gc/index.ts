import type { LanguageCartridge } from '../../types/cartridge';
import { GcStage } from './GcStage';
import { compileGcTrace, type GcMachineState } from './interpreter';

const orphan = `ROOT r1 = ALLOC("User")
n2 = ALLOC("Session")
GC`;

const chain = `ROOT r1 = ALLOC("User")
n2 = ALLOC("Session")
n3 = ALLOC("Token")
LINK r1 -> n2
LINK n2 -> n3
GC`;

const cycle = `n1 = ALLOC("A")
n2 = ALLOC("B")
LINK n1 -> n2
LINK n2 -> n1
GC`;

const reassign = `ROOT r1 = ALLOC("Old")
n2 = ALLOC("New")
DROP ROOT r1
ROOT r1 = ALLOC("Replacement")
LINK r1 -> n2
GC`;

export const gcCartridge: LanguageCartridge<GcMachineState> = {
  id: 'gc',
  name: 'Mark-and-Sweep GC',
  category: 'low-level',
  difficulty: 'beginner',
  dsaConceptTag: 'Reachability Graphs & Heap GC',
  summary:
    'A garbage collector finds objects that can still be reached from roots and reclaims the rest. Mark-and-sweep does it in two passes: walk the graph, then free unmarked nodes.',
  dsaTakeaway:
    'Reachability is a graph search from roots, and cycles are not automatically garbage. An object survives only if some root can reach it, which is why dropping roots matters more than counting references.',
  cheatSheet: [
    {
      command: 'ROOT r1 = ALLOC("User")',
      label: 'Allocate a root',
      description: 'Create an object and put it in the root set.',
      trySnippet: orphan,
      displaySnippet: 'ROOT r1 = ALLOC("User")',
    },
    {
      command: 'n2 = ALLOC("Session")',
      label: 'Allocate an object',
      description: 'Create an object with a handle, but no root.',
      trySnippet: orphan,
      displaySnippet: 'n2 = ALLOC("Session")',
    },
    {
      command: 'LINK r1 -> n2',
      label: 'Add a pointer',
      description: 'Make one heap object point at another.',
      trySnippet: chain,
      displaySnippet: 'LINK r1 -> n2',
    },
    {
      command: 'UNLINK r1 -> n2',
      label: 'Remove a pointer',
      description: 'Delete an edge from the heap graph.',
      trySnippet: `ROOT r1 = ALLOC("User")\nn2 = ALLOC("Session")\nLINK r1 -> n2\nUNLINK r1 -> n2\nGC`,
      displaySnippet: 'UNLINK r1 -> n2',
    },
    {
      command: 'DROP ROOT r1',
      label: 'Drop a root',
      description: 'Remove a root from the root set.',
      trySnippet: reassign,
      displaySnippet: 'DROP ROOT r1',
    },
    {
      command: 'GC',
      label: 'Collect',
      description: 'Run the mark phase, then the sweep phase.',
      trySnippet: cycle,
      displaySnippet: 'GC',
    },
  ],
  examples: [
    {
      id: 'orphan',
      title: 'Basic Orphan Collection',
      description: 'n2 has a handle but no root, so the collector reclaims it.',
      code: orphan,
    },
    {
      id: 'chain',
      title: 'Transitive Reachability Chain',
      description: 'r1 reaches n2, and n2 reaches n3. All three survive.',
      code: chain,
    },
    {
      id: 'cycle',
      title: 'Cyclic Reference Island (Collected!)',
      description:
        'n1 and n2 point at each other, but no root reaches them. The whole cycle is garbage.',
      code: cycle,
    },
    {
      id: 'reassign',
      title: 'Root Reassignment',
      description:
        'r1 moves to a replacement object. The old object loses its root and is collected.',
      code: reassign,
    },
  ],
  compileTrace: compileGcTrace,
  StageComponent: GcStage,
};
