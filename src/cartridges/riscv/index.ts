import type { LanguageCartridge } from '../../types/cartridge';
import { RiscvStage } from './RiscvStage';
import { compileRiscvTrace, type RiscvMachineState } from './interpreter';

const registerMath = `addi a0, zero, 5
addi t0, zero, 3
add a0, a0, t0
addi a1, zero, 0
ecall`;

const hardwiredZero = `addi zero, zero, 99
addi a0, zero, 7
add a0, a0, zero
addi a1, zero, 0
ecall`;

const fibonacci = `addi t0, zero, 0
addi t1, zero, 1
addi t2, zero, 0
addi t3, zero, 8
loop:
add a0, t0, t1
add t0, zero, t1
add t1, zero, a0
addi t2, t2, 1
blt t2, t3, loop
addi a1, zero, 0
ecall`;

const functionCall = `addi a0, zero, 3
jal ra, square
addi a1, zero, 0
ecall
jal zero, done
square:
mul a0, a0, a0
ret
done:
nop`;

const memoryDemo = `addi t0, zero, 0x100
addi t1, zero, 42
sw t1, 0(t0)
lw a0, 0(t0)
addi a1, zero, 0
ecall`;

const printChar = `addi a0, zero, 65
addi a1, zero, 1
ecall`;

export const riscvCartridge: LanguageCartridge<RiscvMachineState> = {
  id: 'riscv',
  name: 'RISC-V RV32I',
  category: 'low-level',
  difficulty: 'intermediate',
  dsaConceptTag: '32-Bit RISC Architecture & Pipeline',
  summary:
    'This is a small RV32I-style core with 32 registers, word-addressed memory, and a five-stage instruction path. Assembly labels become program-counter targets, and x0 always reads zero.',
  dsaTakeaway:
    "Registers are the CPU's fast named slots, memory is the slower indexed store, and branches rewrite the program counter. Pipelining splits one instruction into stages so different instructions can overlap.",
  cheatSheet: [
    {
      command: 'addi rd, rs1, imm',
      label: 'Add immediate',
      description: 'rd = rs1 + imm.',
      trySnippet: registerMath,
      displaySnippet: 'addi a0, zero, 5',
    },
    {
      command: 'add / sub / mul',
      label: 'Register arithmetic',
      description: 'Combine two registers into a destination.',
      trySnippet: registerMath,
      displaySnippet: 'add a0, a0, t0',
    },
    {
      command: 'lw / sw',
      label: 'Memory access',
      description: 'Load or store a 32-bit word at offset(base).',
      trySnippet: memoryDemo,
      displaySnippet: 'sw t1, 0(t0)\nlw a0, 0(t0)',
    },
    {
      command: 'beq / bne / blt',
      label: 'Branches',
      description: 'Compare two registers and maybe jump to a label.',
      trySnippet: fibonacci,
      displaySnippet: 'blt t2, t3, loop',
    },
    {
      command: 'jal / ret',
      label: 'Call and return',
      description: 'jal saves the return index in rd. ret jumps back through ra.',
      trySnippet: functionCall,
      displaySnippet: 'jal ra, square',
    },
    {
      command: 'x0 / zero',
      label: 'Hardwired zero',
      description: 'Writes to x0 are ignored and reads always return 0.',
      trySnippet: hardwiredZero,
      displaySnippet: 'addi zero, zero, 99',
    },
    {
      command: 'ecall',
      label: 'Print',
      description: 'a0 is the value. a1 = 0 prints an integer, a1 = 1 prints a character.',
      trySnippet: printChar,
      displaySnippet: 'addi a0, zero, 65\necall',
    },
  ],
  examples: [
    {
      id: 'abi-math',
      title: 'ABI Register Math (addi / add)',
      description: 'Load 5 and 3 into registers, add them, and print the result.',
      code: registerMath,
    },
    {
      id: 'hardwired-zero',
      title: 'Hardwired Zero (x0) Demo',
      description: 'The write to zero is ignored, so adding zero leaves 7 untouched.',
      code: hardwiredZero,
    },
    {
      id: 'fibonacci-loop',
      title: 'Fibonacci Loop (blt)',
      description: 'Iterate eight times, keeping the two previous values in t0 and t1.',
      code: fibonacci,
    },
    {
      id: 'function-call',
      title: 'Function Call & Return (jal / ra)',
      description: 'jal stores the return index in ra. ret jumps back after squaring 3.',
      code: functionCall,
    },
  ],
  compileTrace: compileRiscvTrace,
  StageComponent: RiscvStage,
};
