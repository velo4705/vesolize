import type { LanguageCartridge } from '../../types/cartridge';
import { PathWalkStage } from './PathWalkStage';
import { compilePathWalkTrace, type PathwalkMachineState } from './interpreter';

const assign = `DIR SetVar
  FILE count=65
DIR Print`;

const conditional = `DIR SetVar
  FILE count=72
DIR If
  DIR Print`;

const loop = `DIR Loop
  FILE times=3
  DIR SetVar
    FILE count=65
  DIR Print`;

const ascii = `DIR SetVar
  FILE count=72
DIR Print
DIR SetVar
  FILE count=73
DIR Print`;

export const pathwalkCartridge: LanguageCartridge<PathwalkMachineState> = {
  id: 'pathwalk',
  name: 'PathWalk / FolderTree',
  category: 'esoteric',
  difficulty: 'beginner',
  dsaConceptTag: 'Directory Trees & Depth-First Execution',
  summary:
    'PathWalk treats a folder tree as a program. Directories are opcodes, files are numeric data, and indentation builds the control-flow tree.',
  dsaTakeaway:
    'A filesystem is a tree, and depth-first execution is a traversal. Folder names select operations while child files supply literals, which is a compact way to encode a stack-free VM.',
  cheatSheet: [
    {
      command: 'DIR SetVar',
      label: 'Set the variable',
      description: 'Set the variable to the sum of the direct FILE values.',
      trySnippet: assign,
      displaySnippet: 'DIR SetVar',
    },
    {
      command: 'DIR Print',
      label: 'Print the variable',
      description: 'Print a character when the value is printable, otherwise the number.',
      trySnippet: assign,
      displaySnippet: 'DIR Print',
    },
    {
      command: 'DIR If',
      label: 'Conditional subtree',
      description: 'Run child folders only when the variable is positive.',
      trySnippet: conditional,
      displaySnippet: 'DIR If',
    },
    {
      command: 'DIR Loop',
      label: 'Repeat subtree',
      description: 'Repeat child folders once per file count, or once per variable.',
      trySnippet: loop,
      displaySnippet: 'DIR Loop',
    },
    {
      command: 'FILE count=N',
      label: 'Data file',
      description: 'Files supply numeric literals to their parent folder.',
      trySnippet: assign,
      displaySnippet: 'FILE count=65',
    },
    {
      command: 'indent',
      label: 'Tree shape',
      description: 'Indentation makes a line a child of the nearest shallower folder.',
      trySnippet: loop,
      displaySnippet: 'nested folders',
    },
  ],
  examples: [
    {
      id: 'assignment',
      title: 'Folder Variable Assignment',
      description: 'SetVar reads 65 from a file, then Print emits A.',
      code: assign,
    },
    {
      id: 'conditional',
      title: 'Conditional Subfolder (If)',
      description: 'A positive variable lets the If folder run its Print child.',
      code: conditional,
    },
    {
      id: 'nested-loop',
      title: 'Nested Loop Directory',
      description: 'The Loop folder repeats its children three times, printing AAA.',
      code: loop,
    },
    {
      id: 'ascii-from-files',
      title: 'Print ASCII from File Counts',
      description: 'Two SetVar and Print pairs build HI from file values.',
      code: ascii,
    },
  ],
  compileTrace: compilePathWalkTrace,
  StageComponent: PathWalkStage,
};
