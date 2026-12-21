import type { LanguageCartridge } from '../../types/cartridge';
import { Chip8Stage } from './Chip8Stage';
import { compileChip8Trace, type Chip8MachineState } from './interpreter';

const drawZero = `@0x300: F0 90 90 90 F0
A300
600A
610A
D015
00FD`;

const walkLoop = `@0x300: 80
A300
6000
6105
6200
D011
7003
7201
3205
1208
00FD`;

const xorErase = `@0x300: F0 90 90 90 F0
A300
600A
610A
D015
D015
00FD`;

const addSkip = `6005
6103
8014
3008
60FF
00FD`;

export const chip8Cartridge: LanguageCartridge<Chip8MachineState> = {
  id: 'chip8',
  name: 'CHIP-8 Fantasy Console',
  category: 'low-level',
  difficulty: 'intermediate',
  featuredRank: 4,
  dsaConceptTag: 'Retro VM & 64×32 Framebuffer',
  summary:
    'CHIP-8 is a tiny 8-bit virtual console with 16 registers, an index register, and a 64 by 32 monochrome display. Opcodes are 16-bit hex words, and sprites are XORed onto the framebuffer.',
  dsaTakeaway:
    'The VM is a fetch-decode-execute loop over a register file and a framebuffer. XOR drawing gives collision detection for free, the same trick used by many sprite engines.',
  cheatSheet: [
    {
      command: '6XNN',
      label: 'Load a byte',
      description: 'Set VX to NN.',
      trySnippet: addSkip,
      displaySnippet: '6005',
    },
    {
      command: '7XNN',
      label: 'Add a byte',
      description: 'Add NN to VX without touching VF.',
      trySnippet: addSkip,
      displaySnippet: '7003',
    },
    {
      command: '8XY4',
      label: 'Add registers',
      description: 'VX = VX + VY, with carry in VF.',
      trySnippet: addSkip,
      displaySnippet: '8014',
    },
    {
      command: 'ANNN',
      label: 'Set the index register',
      description: 'I points at sprite data.',
      trySnippet: drawZero,
      displaySnippet: 'A300',
    },
    {
      command: 'DXYN',
      label: 'Draw a sprite',
      description: 'XOR N bytes from memory at (VX, VY).',
      trySnippet: drawZero,
      displaySnippet: 'D015',
    },
    {
      command: '3XNN',
      label: 'Skip if equal',
      description: 'Skip the next opcode when VX equals NN.',
      trySnippet: addSkip,
      displaySnippet: '3008',
    },
    {
      command: '1NNN',
      label: 'Jump',
      description: 'Set the program counter to address NNN.',
      trySnippet: `1204\n60FF\n00FD`,
      displaySnippet: '1204 jumps over 60FF',
    },
    {
      command: '00E0 / 00FD',
      label: 'Clear and halt',
      description: 'Clear the display, or stop the console.',
      trySnippet: drawZero,
      displaySnippet: '00FD',
    },
  ],
  examples: [
    {
      id: 'draw-zero',
      title: "Draw Number '0' Sprite",
      description: 'Load a 5-row hollow square sprite and draw it at (10, 10).',
      code: drawZero,
    },
    {
      id: 'walk-loop',
      title: 'Bouncing Pixel Loop',
      description: 'Draw a pixel, move it right, and repeat until the counter reaches 5.',
      code: walkLoop,
    },
    {
      id: 'xor-erase',
      title: 'XOR Sprite Erase Demo',
      description: 'Drawing the same sprite twice XORs every pixel back off.',
      code: xorErase,
    },
    {
      id: 'add-skip',
      title: 'Register Addition & Skip',
      description: '5 + 3 is 8, so SE skips the 60FF opcode.',
      code: addSkip,
    },
  ],
  compileTrace: compileChip8Trace,
  StageComponent: Chip8Stage,
};
