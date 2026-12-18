import type { LanguageCartridge } from '../../types/cartridge';
import { BloomStage } from './BloomStage';
import { compileBloomTrace, type BloomMachineState } from './interpreter';

const truePositive = `ADD "cat"
CHECK "cat"`;

const negative = `ADD "cat"
CHECK "bird"`;

const falsePositive = `ADD "cat"
ADD "dog"
CHECK "fox"`;

const saturation = `ADD "cat"
ADD "dog"
ADD "fox"
ADD "bird"
ADD "ant"
ADD "bee"
ADD "cow"
ADD "owl"
CHECK "gnu"`;

export const bloomCartridge: LanguageCartridge<BloomMachineState> = {
  id: 'bloom',
  name: 'Bloom Filter',
  category: 'low-level',
  difficulty: 'beginner',
  dsaConceptTag: 'Probabilistic Hashing & Bit Arrays',
  summary:
    'A Bloom filter is a bit array plus several hash functions. Adding a key sets its hash bits, and checking a key asks whether every one of its bits is already set.',
  dsaTakeaway:
    'The filter can say definitely not present, or probably present. False positives are possible because different keys can share the same bits, but false negatives are not.',
  concepts: [
    {
      id: 'hash-recipes',
      title: 'The three hash recipes',
      body: 'Each hash sums character codes times a repeating coefficient, then takes mod 16. H1 uses 18, 21, 28. H2 uses 20, 20, 3. H3 uses 9, 7, 30. Those constants make "fox" point only at bits already set by "cat" and "dog", even though fox was never added.',
    },
  ],
  cheatSheet: [
    {
      command: 'ADD "cat"',
      label: 'Insert a key',
      description: 'Set all three hash bits for the key.',
      trySnippet: truePositive,
      displaySnippet: 'ADD "cat"',
    },
    {
      command: 'CHECK "cat"',
      label: 'True positive',
      description: 'Every bit is set and the key was added.',
      trySnippet: truePositive,
      displaySnippet: 'CHECK "cat"',
    },
    {
      command: 'CHECK "bird"',
      label: 'Definite negative',
      description: 'At least one bit is zero, so the key is definitely absent.',
      trySnippet: negative,
      displaySnippet: 'CHECK "bird"',
    },
    {
      command: 'H1 H2 H3',
      label: 'Three hash functions',
      description: 'The same key maps to three bit indices.',
      trySnippet: falsePositive,
      displaySnippet: 'H1, H2, H3',
    },
    {
      command: 'false positive',
      label: 'A crafted collision',
      description: 'All bits are set by other keys, so the filter says probably present.',
      trySnippet: falsePositive,
      displaySnippet: 'CHECK "fox"',
    },
    {
      command: 'fill ratio',
      label: 'Saturation',
      description: 'As more bits turn on, false positives become more likely.',
      trySnippet: saturation,
      displaySnippet: '8 inserts, then CHECK "gnu"',
    },
  ],
  examples: [
    {
      id: 'true-positive',
      title: 'Insert & True Positive',
      description: 'Adding cat sets its three bits, so checking cat finds all of them.',
      code: truePositive,
    },
    {
      id: 'definite-negative',
      title: 'Definite Negative (0 Bit Miss)',
      description: 'Bird shares one bit with cat but misses another, so it is definitely absent.',
      code: negative,
    },
    {
      id: 'false-positive',
      title: 'False Positive Collision Demo',
      description: 'Fox was never added, but cat and dog already set all three of its bits.',
      code: falsePositive,
    },
    {
      id: 'saturation',
      title: 'Filter Saturation (>70% Full)',
      description: 'Eight keys fill 14 of 16 bits, and checking gnu now returns a false positive.',
      code: saturation,
    },
  ],
  compileTrace: compileBloomTrace,
  StageComponent: BloomStage,
};
