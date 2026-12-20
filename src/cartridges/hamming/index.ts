import type { LanguageCartridge } from '../../types/cartridge';
import { HammingStage } from './HammingStage';
import { compileHammingTrace, type HammingMachineState } from './interpreter';

const clean = 'ENCODE 1011\nDECODE';
const flipData = 'ENCODE 1011\nFLIP_BIT 3\nDECODE';
const flipParity = 'ENCODE 1011\nFLIP_BIT 2\nDECODE';
const allOnes = 'ENCODE 1111\nDECODE';

export const hammingCartridge: LanguageCartridge<HammingMachineState> = {
  id: 'hamming',
  name: 'Hamming Error Correction',
  category: 'low-level',
  difficulty: 'beginner',
  dsaConceptTag: 'Parity Bits & Single-Bit Error Repair',
  summary:
    'Hamming codes add parity bits to detect and repair one-bit errors. Each parity bit checks an overlapping set of positions, so a failed set points at the damaged bit.',
  dsaTakeaway:
    'Overlapping parity checks form a binary address for the error. The syndrome is the position number, and correcting it is just flipping one bit.',
  cheatSheet: [
    {
      command: 'ENCODE 1011',
      label: 'Build a frame',
      description: 'Place data at 3,5,6,7 and compute P1, P2, P4.',
      trySnippet: clean,
    },
    {
      command: 'FLIP_BIT 3',
      label: 'Inject noise',
      description: 'Toggle one transmitted bit.',
      trySnippet: flipData,
    },
    {
      command: 'DECODE',
      label: 'Check and repair',
      description: 'Recompute parity, form the syndrome, flip the bad bit, and extract data.',
      trySnippet: flipData,
    },
    {
      command: 'P1',
      label: 'Check 1,3,5,7',
      description: 'The first syndrome bit.',
      trySnippet: flipParity,
    },
    {
      command: 'P2',
      label: 'Check 2,3,6,7',
      description: 'The second syndrome bit.',
      trySnippet: flipParity,
    },
    {
      command: 'P4',
      label: 'Check 4,5,6,7',
      description: 'The third syndrome bit.',
      trySnippet: clean,
    },
    {
      command: 'syndrome',
      label: 'P4 P2 P1',
      description: 'A binary address from 1 to 7, or 0 for no error.',
      trySnippet: flipData,
    },
  ],
  examples: [
    {
      id: 'clean',
      title: 'Clean Encode & Decode (1011)',
      description: 'No error, so the syndrome is 0 and 1011 comes back.',
      code: clean,
    },
    {
      id: 'flip-data',
      title: 'Single-Bit Flip & Auto-Heal',
      description: 'Bit 3 is corrupted, the syndrome is 3, and it is flipped back.',
      code: flipData,
    },
    {
      id: 'flip-parity',
      title: 'Parity Bit Corruption (P2)',
      description: 'Bit 2 is corrupted, which is P2 itself.',
      code: flipParity,
    },
    {
      id: 'all-ones',
      title: 'All-Ones Frame (1111)',
      description: 'Four data 1s produce parity bits that are all 1 too.',
      code: allOnes,
    },
  ],
  compileTrace: compileHammingTrace,
  StageComponent: HammingStage,
};
