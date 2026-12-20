import type { LanguageCartridge } from '../../types/cartridge';
import { MerkleStage } from './MerkleStage';
import { compileMerkleTrace, type MerkleMachineState } from './interpreter';

const fourBlocks = 'DATA ["tx1", "tx2", "tx3", "tx4"]';
const tamper = `${fourBlocks}
TAMPER 1 "hacked"`;
const proof = `${fourBlocks}
PROOF 2`;
const ledger = `DATA ["tx1", "tx2", "tx3", "tx4", "tx5", "tx6", "tx7", "tx8"]
PROOF 5`;

export const merkleCartridge: LanguageCartridge<MerkleMachineState> = {
  id: 'merkle',
  name: 'Merkle Hash Tree',
  category: 'low-level',
  difficulty: 'beginner',
  dsaConceptTag: 'Cryptographic Hash Trees & Proofs',
  summary:
    'A Merkle tree hashes data at the leaves and hashes pairs upward until one root remains. Changing one leaf changes every hash on its path.',
  dsaTakeaway:
    'A single root commits to the whole dataset. An inclusion proof needs only the sibling hash at each level, so verification is O(log n).',
  cheatSheet: [
    {
      command: 'DATA ["tx1", "tx2"]',
      label: 'Build the tree',
      description: 'Each string becomes a leaf hash, then pairs combine upward.',
      trySnippet: fourBlocks,
      displaySnippet: 'DATA [...]',
    },
    {
      command: 'TAMPER 1 "hacked"',
      label: 'Change one leaf',
      description: 'The leaf hash and every ancestor hash change.',
      trySnippet: tamper,
      displaySnippet: 'TAMPER 1 "hacked"',
    },
    {
      command: 'PROOF 2',
      label: 'Inclusion proof',
      description: 'Collect the sibling hash at each level from leaf to root.',
      trySnippet: proof,
      displaySnippet: 'PROOF 2',
    },
    {
      command: 'Merkle root',
      label: 'The commitment',
      description: 'One hash summarizes every leaf.',
      trySnippet: fourBlocks,
      displaySnippet: 'root hash',
    },
    {
      command: 'sibling',
      label: 'Proof nodes',
      description: 'Each proof level needs the other child of the parent.',
      trySnippet: proof,
      displaySnippet: 'O(log n) hashes',
    },
    {
      command: 'odd leaf count',
      label: 'Duplicate the last leaf',
      description: 'An odd level duplicates its final node before pairing.',
      trySnippet: 'DATA ["a", "b", "c"]\nPROOF 2',
      displaySnippet: 'DATA ["a", "b", "c"]',
    },
  ],
  examples: [
    {
      id: 'four-blocks',
      title: '4-Block Merkle Root Build',
      description: 'Four leaves combine into two parents and one root.',
      code: fourBlocks,
    },
    {
      id: 'tamper',
      title: 'Tamper Detection Avalanche',
      description: 'Changing tx2 changes its leaf hash, its parent, and the root.',
      code: tamper,
    },
    {
      id: 'proof',
      title: 'O(log n) Inclusion Proof',
      description: 'Leaf 2 needs only its sibling at each level to verify the root.',
      code: proof,
    },
    {
      id: 'ledger',
      title: '8-Transaction Ledger',
      description: 'Eight transactions form a four-level tree and a three-hash proof.',
      code: ledger,
    },
  ],
  compileTrace: compileMerkleTrace,
  StageComponent: MerkleStage,
};
