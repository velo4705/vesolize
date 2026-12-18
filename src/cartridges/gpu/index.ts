import type { LanguageCartridge } from '../../types/cartridge';
import { GpuStage } from './GpuStage';
import { compileGpuTrace, type GpuMachineState } from './interpreter';

const doubling = `MOV R0, TID
MUL R0, 2
STORE [TID], R0`;

const divergence = `MOV R0, TID
IF_LT TID, 4
  ADD R0, 10
ELSE
  ADD R0, 20
ENDIF
STORE [TID], R0`;

const scatter = `MOV R0, TID
MOV R1, 5
MUL R0, R1
STORE [TID], R0`;

const clamping = `MOV R0, TID
MUL R0, 3
IF_LT R0, 10
  MOV R0, 10
ELSE
  MOV R0, 20
ENDIF
STORE [TID], R0`;

export const gpuCartridge: LanguageCartridge<GpuMachineState> = {
  id: 'gpu',
  name: 'GPU SIMT Warp',
  category: 'low-level',
  difficulty: 'intermediate',
  dsaConceptTag: 'SIMT Parallelism & Branch Divergence',
  summary:
    'A GPU warp runs the same instruction across many lanes. Each lane has its own registers and thread ID, while a mask decides which lanes are active.',
  dsaTakeaway:
    'SIMT executes one instruction for a group of threads. When a branch splits the warp, both sides run serially under different masks, which is why divergence costs time.',
  cheatSheet: [
    {
      command: 'MOV R0, TID',
      label: 'Move a value',
      description: 'Copy TID or another register into R0 or R1.',
      trySnippet: doubling,
      displaySnippet: 'MOV R0, TID',
    },
    {
      command: 'ADD / MUL',
      label: 'Lane arithmetic',
      description: 'Every active lane runs the same arithmetic instruction.',
      trySnippet: doubling,
      displaySnippet: 'MUL R0, 2',
    },
    {
      command: 'IF_LT R0, 4',
      label: 'Split the warp',
      description: 'Active lanes that pass run THEN. The rest run ELSE.',
      trySnippet: divergence,
      displaySnippet: 'IF_LT TID, 4',
    },
    {
      command: 'ELSE / ENDIF',
      label: 'Flip and reconverge',
      description: 'ELSE flips the mask, and ENDIF restores the parent mask.',
      trySnippet: divergence,
      displaySnippet: 'ELSE ... ENDIF',
    },
    {
      command: 'STORE [TID], R0',
      label: 'Scatter to memory',
      description: 'Each active lane writes its own value.',
      trySnippet: scatter,
      displaySnippet: 'STORE [TID], R0',
    },
    {
      command: 'execMask',
      label: 'Who is active',
      description: 'The LED under each lane is 1 when active and 0 when masked.',
      trySnippet: divergence,
      displaySnippet: '8 lanes, split mask',
    },
  ],
  examples: [
    {
      id: 'array-doubling',
      title: 'Parallel Array Doubling (TID * 2)',
      description: 'All eight lanes multiply their thread ID by 2 and store the result.',
      code: doubling,
    },
    {
      id: 'warp-divergence',
      title: 'Warp Divergence Demo (IF_LT TID, 4)',
      description: 'Lanes 0 to 3 take THEN, lanes 4 to 7 take ELSE, and the mask flips between them.',
      code: divergence,
    },
    {
      id: 'memory-scatter',
      title: 'Thread-ID Memory Scatter',
      description: 'Each lane multiplies its TID by 5 and writes to its own memory address.',
      code: scatter,
    },
    {
      id: 'threshold-clamping',
      title: 'Threshold Clamping',
      description: 'Values below 10 clamp to 10. The rest clamp to 20.',
      code: clamping,
    },
  ],
  compileTrace: compileGpuTrace,
  StageComponent: GpuStage,
};
