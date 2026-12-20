import type {
  CheatSheetItem,
  CodeExample,
  LanguageCartridge,
  SubCartridge,
} from '../../types/cartridge';
import { CompressionStage } from './CompressionStage';
import {
  compileHuffmanTrace,
  compileShannonFanoTrace,
  type CompressionMachineState,
} from './interpreter';

const examples: CodeExample[] = [
  {
    id: 'abracadabra',
    title: 'Classic "ABRACADABRA"',
    description: 'A is the runaway favourite, so it gets the shortest code.',
    code: 'ABRACADABRA',
  },
  {
    id: 'skewed',
    title: 'Skewed Frequencies ("AAAAABBC")',
    description: 'Five As, two Bs, and one C make a very lopsided tree.',
    code: 'AAAAABBC',
  },
  {
    id: 'beep',
    title: '"BEEP BOOP BEER!"',
    description: 'Spaces and punctuation are symbols too.',
    code: 'BEEP BOOP BEER!',
  },
  {
    id: 'uniform',
    title: 'Uniform Distribution ("ABCDEFGH")',
    description: 'Eight equally likely characters produce eight equal-length codes.',
    code: 'ABCDEFGH',
  },
];

const huffmanCheatSheet: CheatSheetItem[] = [
  {
    command: 'frequency count',
    label: 'Count characters',
    description: 'Each character becomes a weighted leaf.',
    trySnippet: 'ABRACADABRA',
  },
  {
    command: 'min-heap',
    label: 'Priority queue',
    description: 'The two lightest nodes sit at the front.',
    trySnippet: 'ABRACADABRA',
  },
  {
    command: 'merge',
    label: 'Greedy merge',
    description: 'Pop two nodes, make a parent with their combined weight, and push it back.',
    trySnippet: 'AAAAABBC',
  },
  {
    command: '0 / 1',
    label: 'Prefix codes',
    description: 'Left edges are 0 and right edges are 1. Leaves get the path from the root.',
    trySnippet: 'ABRACADABRA',
  },
  {
    command: 'bitstream',
    label: 'Encode the text',
    description: 'Replace each character with its code and concatenate.',
    trySnippet: 'BEEP BOOP BEER!',
  },
  {
    command: 'ratio',
    label: 'Measure the savings',
    description: 'Compare the encoded bit count with 8-bit ASCII.',
    trySnippet: 'ABCDEFGH',
  },
];

const shannonFanoCheatSheet: CheatSheetItem[] = [
  {
    command: 'sort desc',
    label: 'Heaviest first',
    description: 'Order characters from most frequent to least frequent.',
    trySnippet: 'ABRACADABRA',
  },
  {
    command: 'split',
    label: 'Balance the weights',
    description: 'Cut the sorted list where the two total weights are closest.',
    trySnippet: 'AAAAABBC',
  },
  {
    command: 'recurse',
    label: 'Repeat on each half',
    description: 'The left group gets 0 and the right group gets 1, then each half splits again.',
    trySnippet: 'ABRACADABRA',
  },
  {
    command: 'prefix code',
    label: 'Read the leaves',
    description: 'Every leaf receives the edge labels on its root path.',
    trySnippet: 'BEEP BOOP BEER!',
  },
  {
    command: 'bitstream',
    label: 'Encode the text',
    description: 'Use the codebook to build the binary ribbon.',
    trySnippet: 'ABCDEFGH',
  },
];

const huffmanSub: SubCartridge<CompressionMachineState> = {
  id: 'huffman',
  name: 'Huffman Coding',
  badge: 'Min-Heap',
  summary:
    'Bottom-up compression: count characters, merge the two lightest nodes, and read the codes from the finished tree.',
  dsaTakeaway:
    'A min-heap repeatedly exposes the two smallest weights. Merging them greedily produces an optimal prefix-free code.',
  cheatSheet: huffmanCheatSheet,
  examples,
};

const shannonFanoSub: SubCartridge<CompressionMachineState> = {
  id: 'shannon-fano',
  name: 'Shannon-Fano Coding',
  badge: 'Top-Down',
  summary:
    'Top-down compression: sort by frequency, split into two nearly equal-weight groups, and recurse.',
  dsaTakeaway:
    'Shannon-Fano is the top-down counterpart. It is prefix-free and simple, but an even split does not guarantee Huffman-optimal code lengths.',
  cheatSheet: shannonFanoCheatSheet,
  examples,
  compileTrace: compileShannonFanoTrace,
};

export const compressionCartridge: LanguageCartridge<CompressionMachineState> = {
  id: 'compression',
  name: 'Compression Trees',
  category: 'low-level',
  difficulty: 'beginner',
  dsaConceptTag: 'Priority Queues & Prefix Trees',
  summary:
    'Turns plain text into variable-length binary bitstreams by assigning shorter bit codes to frequent characters and longer codes to rare ones.',
  dsaTakeaway:
    'Huffman coding uses a Min-Heap (Priority Queue) to greedily merge the two lowest-frequency nodes bottom-up, guaranteeing optimal prefix-free compression used inside ZIP, PNG, and MP3 files.',
  cheatSheet: huffmanCheatSheet,
  examples,
  compileTrace: compileHuffmanTrace,
  StageComponent: CompressionStage,
  subCartridges: [huffmanSub, shannonFanoSub],
};
