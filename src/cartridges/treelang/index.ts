import type { LanguageCartridge } from '../../types/cartridge';
import { TreeLangStage } from './TreeLangStage';
import { compileTreeLangTrace, type TreeLangMachineState } from './interpreter';

const arithmetic = `ROOT
  OUT
    ADD
      VAL 2
      MUL
        VAL 3
        VAL 4`;

const conditional = `ROOT
  OUT
    IF_POS
      VAL 1
      VAL 72
      VAL 0`;

const deepSum = `ROOT
  OUT
    ADD
      ADD
        ADD
          VAL 1
          VAL 2
        VAL 3
      VAL 4`;

const ascii = `ROOT
  OUT
    ADD
      VAL 72
      VAL 0`;

export const treelangCartridge: LanguageCartridge<TreeLangMachineState> = {
  id: 'treelang',
  name: 'TreeLang',
  category: 'esoteric',
  difficulty: 'beginner',
  dsaConceptTag: 'N-Ary Tree Traversal (DFS)',
  summary:
    'TreeLang is an indentation-shaped tree. Each line is a node, and execution walks depth-first, returning values from children to parents.',
  dsaTakeaway:
    'A tree is a recursive data structure, and post-order traversal is the natural evaluator. Branch nodes can choose whether a subtree is visited at all.',
  cheatSheet: [
    {
      command: 'VAL n',
      label: 'A leaf value',
      description: 'Return an integer from a leaf node.',
      trySnippet: arithmetic,
      displaySnippet: 'VAL 2',
    },
    {
      command: 'ADD',
      label: 'Sum children',
      description: 'Evaluate every child and return their sum.',
      trySnippet: arithmetic,
      displaySnippet: 'ADD',
    },
    {
      command: 'MUL',
      label: 'Multiply children',
      description: 'Evaluate every child and return their product.',
      trySnippet: arithmetic,
      displaySnippet: 'MUL',
    },
    {
      command: 'IF_POS',
      label: 'Conditional subtree',
      description: 'Evaluate child 1. If positive, run child 2, otherwise run child 3.',
      trySnippet: conditional,
      displaySnippet: 'IF_POS',
    },
    {
      command: 'OUT',
      label: 'Print child values',
      description: 'Print each child value as a character when printable, otherwise as a number.',
      trySnippet: ascii,
      displaySnippet: 'OUT',
    },
    {
      command: 'indent',
      label: 'The tree shape',
      description: 'Indentation decides which node is the parent.',
      trySnippet: deepSum,
      displaySnippet: 'ROOT\\n  OUT\\n    ADD',
    },
  ],
  examples: [
    {
      id: 'arithmetic',
      title: 'Arithmetic Expression Tree',
      description: '2 + (3 * 4) evaluates bottom-up to 14.',
      code: arithmetic,
    },
    {
      id: 'conditional',
      title: 'Conditional Branch Subtree',
      description: 'IF_POS sees 1, runs the true branch, and skips the false subtree.',
      code: conditional,
    },
    {
      id: 'deep-sum',
      title: 'Deep Nested Sum',
      description: 'Four values bubble up through three nested ADD nodes to 10.',
      code: deepSum,
    },
    {
      id: 'ascii-tree',
      title: 'ASCII Character Tree',
      description: 'The value 72 is printable, so OUT renders it as H.',
      code: ascii,
    },
  ],
  compileTrace: compileTreeLangTrace,
  StageComponent: TreeLangStage,
};
