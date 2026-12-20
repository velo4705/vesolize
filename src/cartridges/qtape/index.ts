import type { LanguageCartridge } from '../../types/cartridge';
import { QtapeStage } from './QtapeStage';
import { compileQtapeTrace, type QtapeMachineState } from './interpreter';

const coin = 'H M';
const bell = 'H CNOT M > M';
const teleport = 'H CNOT M > M X M';
const register = 'H > H > H > H';

export const qtapeCartridge: LanguageCartridge<QtapeMachineState> = {
  id: 'qtape',
  name: 'Q-Tape',
  category: 'esoteric',
  difficulty: 'intermediate',
  dsaConceptTag: 'Superposition States & Wave Collapse',
  summary:
    'Q-Tape is a quantum-inspired bit tape. Cells can be definite or in a 50/50 superposition, and measurement collapses an entangled group.',
  dsaTakeaway:
    'Superposition is represented as a shared unknown bit plus per-cell flips. Measuring one member collapses the whole group, which is the key behavior of entanglement.',
  cheatSheet: [
    {
      command: '> <',
      label: 'Move the pointer',
      description: 'Select the cell that the next gate acts on.',
      trySnippet: bell,
      displaySnippet: '>',
    },
    {
      command: 'X',
      label: 'Bit flip',
      description: 'Flip a definite bit, or flip the phase of a superposition member.',
      trySnippet: teleport,
      displaySnippet: 'X',
    },
    {
      command: 'H',
      label: 'Hadamard',
      description: 'Put a definite bit into a 50/50 superposition.',
      trySnippet: coin,
      displaySnippet: 'H',
    },
    {
      command: 'CNOT',
      label: 'Entangle',
      description: 'Use the current cell as control and the right neighbour as target.',
      trySnippet: bell,
      displaySnippet: 'CNOT',
    },
    {
      command: 'M',
      label: 'Measure',
      description: 'Collapse the current cell and any entangled partners.',
      trySnippet: coin,
      displaySnippet: 'M',
    },
    {
      command: 'superposition',
      label: 'Split bar',
      description: 'A cell shows both |0⟩ and |1⟩ until it is measured.',
      trySnippet: register,
      displaySnippet: 'H > H > H > H',
    },
    {
      command: 'entanglement',
      label: 'Shared group',
      description: 'Cells in the same group share one collapse outcome.',
      trySnippet: bell,
      displaySnippet: 'H CNOT',
    },
  ],
  examples: [
    {
      id: 'coin',
      title: 'Hadamard Coin Flip (H M)',
      description: 'H creates a superposition, then M collapses it deterministically.',
      code: coin,
    },
    {
      id: 'bell',
      title: 'Bell State Entanglement (H CNOT)',
      description: 'Measuring the control collapses its partner too.',
      code: bell,
    },
    {
      id: 'teleport',
      title: 'Quantum Teleportation Snippet',
      description: 'A stylized H, CNOT, measure, X, measure sequence.',
      code: teleport,
    },
    {
      id: 'register',
      title: '4-Bit Superposition Register',
      description: 'Four Hadamards put cells 0 to 3 into independent superpositions.',
      code: register,
    },
  ],
  compileTrace: compileQtapeTrace,
  StageComponent: QtapeStage,
};
