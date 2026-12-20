import type { Ves8MachineState } from '../ves8/interpreter';
import type { RiscvMachineState } from '../riscv/interpreter';
import { Ves8Stage } from '../ves8/Ves8Stage';
import { RiscvStage } from '../riscv/RiscvStage';

export type AssemblyMachineState =
  | { kind: 'ves8'; state: Ves8MachineState }
  | { kind: 'riscv'; state: RiscvMachineState };

interface AssemblyStageProps {
  state: AssemblyMachineState;
  output: string;
}

export function AssemblyStage({ state, output }: AssemblyStageProps) {
  if (state.kind === 'ves8') return <Ves8Stage state={state.state} output={output} />;
  return <RiscvStage state={state.state} output={output} />;
}
