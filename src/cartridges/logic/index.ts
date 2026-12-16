import type { LanguageCartridge } from '../../types/cartridge';
import { LogicStage } from './LogicStage';
import { compileLogicTrace, type LogicMachineState } from './interpreter';

const halfAdder = `INPUT A = 0,1,0,1
INPUT B = 0,0,1,1
CLOCK 4
S = A XOR B
C = A AND B`;

const srLatch = `INPUT S = 0,1,0,0,0,0
INPUT R = 0,0,0,1,0,0
CLOCK 6
NR = NOT R
KEEP = NR AND Q
SET = S OR KEEP
Q = DFF(SET)`;

const mux = `INPUT A = 1,0,1,0
INPUT B = 0,1,0,1
INPUT SEL = 0,0,1,1
CLOCK 4
NSEL = NOT SEL
P = A AND NSEL
Q = B AND SEL
OUT = P OR Q`;

const counter = `CLOCK 5
NQ = NOT Q
Q = DFF(NQ)`;

export const logicCartridge: LanguageCartridge<LogicMachineState> = {
  id: 'logic',
  name: 'Logic Gate HDL',
  category: 'low-level',
  difficulty: 'intermediate',
  dsaConceptTag: 'Boolean Circuits & Timing',
  summary:
    'Logic Gate HDL is a tiny netlist language. You declare inputs, wire gates together, and clock the circuit so signals propagate cycle by cycle.',
  dsaTakeaway:
    'Combinational gates settle within a cycle, while DFF holds a value until the next clock. The waveform is a time series of every wire, the same idea as a logic analyzer.',
  cheatSheet: [
    {
      command: 'INPUT A = 1',
      label: 'Set an input',
      description: 'Give an input one value or a sequence of values across cycles.',
      trySnippet: halfAdder,
      displaySnippet: 'INPUT A = 0,1,0,1',
    },
    {
      command: 'S = A XOR B',
      label: 'Wire a gate',
      description: 'AND, OR, XOR, and NOT combine signals.',
      trySnippet: halfAdder,
      displaySnippet: 'S = A XOR B',
    },
    {
      command: 'Q = DFF(S)',
      label: 'Store a bit',
      description: 'A D flip-flop outputs its previous value and samples the input on each clock.',
      trySnippet: counter,
      displaySnippet: 'Q = DFF(NQ)',
    },
    {
      command: 'CLOCK 4',
      label: 'Run cycles',
      description: 'Set how many clock cycles to evaluate.',
      trySnippet: counter,
      displaySnippet: 'CLOCK 5',
    },
    {
      command: 'NOT',
      label: 'Invert a signal',
      description: 'Turn 0 into 1 and 1 into 0.',
      trySnippet: mux,
      displaySnippet: 'NSEL = NOT SEL',
    },
  ],
  examples: [
    {
      id: 'half-adder',
      title: 'Half Adder (Sum & Carry)',
      description: 'XOR gives the sum bit and AND gives the carry for every input pair.',
      code: halfAdder,
    },
    {
      id: 'sr-latch',
      title: 'SR Latch / Flip-Flop Memory',
      description:
        'S sets the latch, R resets it, and DFF keeps the stored bit for the next cycle.',
      code: srLatch,
    },
    {
      id: 'mux',
      title: '2-to-1 Multiplexer',
      description: 'SEL chooses whether A or B reaches OUT.',
      code: mux,
    },
    {
      id: 'clock-counter',
      title: '4-Step Clock Counter',
      description: 'A DFF fed by its own inverse toggles once per clock, producing 0, 1, 0, 1, 0.',
      code: counter,
    },
  ],
  compileTrace: compileLogicTrace,
  StageComponent: LogicStage,
};
