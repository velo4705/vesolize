import type {
  ExecutionStep,
  LanguageCartridge,
  SubCartridge,
} from '../../types/cartridge';
import { riscvCartridge } from '../riscv';
import type { RiscvMachineState } from '../riscv/interpreter';
import { ves8Cartridge } from '../ves8';
import type { Ves8MachineState } from '../ves8/interpreter';
import { AssemblyStage, type AssemblyMachineState } from './AssemblyStage';

function wrapVes8(
  code: string,
  input?: string,
  maxSteps?: number,
): ExecutionStep<AssemblyMachineState>[] {
  return ves8Cartridge.compileTrace(code, input, maxSteps).map((step) => ({
    ...step,
    machineState: { kind: 'ves8', state: step.machineState } as AssemblyMachineState,
  }));
}

function wrapRiscv(
  code: string,
  input?: string,
  maxSteps?: number,
): ExecutionStep<AssemblyMachineState>[] {
  return riscvCartridge.compileTrace(code, input, maxSteps).map((step) => ({
    ...step,
    machineState: { kind: 'riscv', state: step.machineState } as AssemblyMachineState,
  }));
}

const ves8Sub: SubCartridge<AssemblyMachineState> = {
  id: 'ves8',
  name: 'VES-8 Assembly',
  badge: '8-bit',
  summary: ves8Cartridge.summary,
  dsaTakeaway: ves8Cartridge.dsaTakeaway,
  cheatSheet: ves8Cartridge.cheatSheet,
  examples: ves8Cartridge.examples,
  concepts: ves8Cartridge.concepts,
  compileTrace: wrapVes8,
};

const riscvSub: SubCartridge<AssemblyMachineState> = {
  id: 'riscv',
  name: 'RISC-V RV32I',
  badge: '32-Bit',
  summary: riscvCartridge.summary,
  dsaTakeaway: riscvCartridge.dsaTakeaway,
  cheatSheet: riscvCartridge.cheatSheet,
  examples: riscvCartridge.examples,
  concepts: riscvCartridge.concepts,
  compileTrace: wrapRiscv,
};

export const assemblyCartridge: LanguageCartridge<AssemblyMachineState> = {
  id: 'assembly',
  name: 'CPU Assembly',
  category: 'low-level',
  difficulty: 'intermediate',
  featuredRank: 2,
  dsaConceptTag: 'Registers, Memory & Instruction Sets',
  summary:
    'CPU Assembly gathers two machine models under one stage: an 8-bit accumulator CPU and a 32-bit RISC-V core. Switch dialects to compare how each one names registers, addresses memory, and controls the program counter.',
  dsaTakeaway:
    'Both machines are register machines with a program counter, but they trade simplicity against scale. The accumulator style keeps one central working register, while RISC-V spreads work across many named registers and a pipeline.',
  cheatSheet: ves8Cartridge.cheatSheet,
  concepts: ves8Cartridge.concepts,
  examples: ves8Cartridge.examples,
  acceptsInput: false,
  compileTrace: wrapVes8,
  StageComponent: AssemblyStage,
  subCartridges: [ves8Sub, riscvSub],
};

export type { AssemblyMachineState };
export type AssemblyVes8State = { kind: 'ves8'; state: Ves8MachineState };
export type AssemblyRiscvState = { kind: 'riscv'; state: RiscvMachineState };
