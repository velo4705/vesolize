import type { LanguageCartridge } from '../../types/cartridge';
import { PietEditor } from './PietEditor';
import { PietStage } from './PietStage';
import { compilePietTrace, type PietMachineState } from './interpreter';
import {
  BLACK_INDEX,
  chroma,
  serializePietGrid,
  type PietGrid,
} from './colors';

function stripCanvas(blocks: Array<{ color: number; width: number }>, minWidth = 10): string {
  const totalWidth = blocks.reduce((sum, block) => sum + block.width, 0);
  const width = Math.max(minWidth, totalWidth);
  const height = 10;
  const pixels = Array<number>(width * height).fill(BLACK_INDEX);
  let x = 0;

  for (const block of blocks) {
    for (let offset = 0; offset < block.width; offset += 1) {
      pixels[x + offset] = block.color;
    }
    x += block.width;
  }

  const grid: PietGrid = { width, height, pixels };
  return serializePietGrid(grid);
}

const pushPrint = stripCanvas([
  { color: chroma(0, 0), width: 5 },
  { color: chroma(0, 1), width: 1 },
  { color: chroma(5, 2), width: 1 },
]);

const addition = stripCanvas([
  { color: chroma(0, 0), width: 2 },
  { color: chroma(0, 1), width: 3 },
  { color: chroma(0, 2), width: 1 },
  { color: chroma(1, 2), width: 1 },
  { color: chroma(0, 0), width: 1 },
]);

const hello = stripCanvas([
  { color: chroma(0, 0), width: 8 },
  { color: chroma(0, 1), width: 9 },
  { color: chroma(0, 2), width: 1 },
  { color: chroma(1, 1), width: 1 },
  { color: chroma(5, 1), width: 1 },
  { color: chroma(4, 0), width: 1 },
  { color: chroma(4, 1), width: 1 },
  { color: chroma(5, 1), width: 1 },
  { color: chroma(4, 0), width: 1 },
]);

const cornerLoop = (() => {
  const width = 10;
  const height = 10;
  const pixels = Array<number>(width * height).fill(BLACK_INDEX);
  pixels[0] = chroma(0, 0);
  pixels[1] = chroma(0, 1);
  pixels[width + 1] = chroma(0, 2);
  pixels[width] = chroma(0, 1);
  return serializePietGrid({ width, height, pixels });
})();

export const pietCartridge: LanguageCartridge<PietMachineState> = {
  id: 'piet',
  name: 'Piet',
  category: 'esoteric',
  difficulty: 'intermediate',
  dsaConceptTag: '2D Color Regions & Stack',
  summary:
    'Piet is a 2D language painted as pixel art. The instruction pointer moves between color blocks, and the hue and lightness change between blocks chooses the next opcode.',
  dsaTakeaway:
    'The grid is a 2D array of color regions, and the program counter is a direction plus a chooser. The stack handles the data, so the same picture can encode control flow and carry values.',
  cheatSheet: [
    {
      command: 'ΔHue, ΔLightness',
      label: 'Opcode math',
      description: 'opcode = ΔHue × 3 + ΔLightness, using modulo 6 and modulo 3.',
      trySnippet: pushPrint,
      displaySnippet: 'canvas: push 5, then out(number)',
    },
    {
      command: 'push',
      label: 'Push the codel size',
      description: 'Opcode 1 pushes the size of the block you just left.',
      trySnippet: pushPrint,
      displaySnippet: 'canvas: a 5-pixel block followed by push',
    },
    {
      command: 'white',
      label: 'Slide through',
      description: 'White cells do not execute. The pointer slides through them in the current direction.',
      trySnippet: hello,
      displaySnippet: 'canvas: print HI using white-free blocks',
    },
    {
      command: 'black',
      label: 'Wall',
      description: 'Black blocks stop the pointer. The codel chooser toggles and the direction rotates.',
      trySnippet: cornerLoop,
      displaySnippet: 'canvas: a 2x2 loop that bounces between corners',
    },
    {
      command: 'DP / CC',
      label: 'Direction pointer and codel chooser',
      description: 'DP picks an edge direction. CC picks which edge cell on that side to leave from.',
      trySnippet: cornerLoop,
      displaySnippet: 'canvas: watch DP and CC change at each corner',
    },
    {
      command: 'out(char)',
      label: 'Print a character',
      description: 'Opcode 17 pops a number and prints it as a character.',
      trySnippet: hello,
      displaySnippet: 'canvas: prints HI',
    },
  ],
  examples: [
    {
      id: 'push-print',
      title: 'Push & Print Number',
      description: 'A 5-pixel block pushes 5, then the next transition runs out(number).',
      code: pushPrint,
    },
    {
      id: 'simple-addition',
      title: 'Simple Addition (2 + 3)',
      description: 'Two pushes leave 2 and 3 on the stack, then add and out(number).',
      code: addition,
    },
    {
      id: 'print-hi',
      title: 'Print "HI"',
      description: 'Build 72, print H, then build 73 and print I.',
      code: hello,
    },
    {
      id: 'corner-bounce',
      title: 'Corner Bounce Loop',
      description:
        'A 2x2 ring of color blocks makes the pointer turn corners forever. The trace stops at the step limit.',
      code: cornerLoop,
    },
  ],
  compileTrace: compilePietTrace,
  StageComponent: PietStage,
  CustomEditorComponent: PietEditor,
};
