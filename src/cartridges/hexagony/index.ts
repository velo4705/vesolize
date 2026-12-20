import type { LanguageCartridge } from '../../types/cartridge';
import { HexagonyStage } from './HexagonyStage';
import { compileHexagonyTrace, type HexagonyMachineState } from './interpreter';

function hexSource(radius: number, cells: Record<string, string>): string {
  const chars: string[] = [];
  for (let r = -radius; r <= radius; r += 1) {
    const qStart = Math.max(-radius, -radius - r);
    const qEnd = Math.min(radius, radius - r);
    for (let q = qStart; q <= qEnd; q += 1) chars.push(cells[`${q},${r}`] ?? '.');
  }
  return chars.join('');
}

const mirrorBounce = hexSource(6, {
  '3,0': '|',
  '-3,0': '|',
});

const hexMath = hexSource(6, {
  '0,0': '2',
  '1,0': '}',
  '2,0': '3',
  '3,0': '{',
  '4,0': '+',
  '5,0': '!',
  '6,0': '@',
});

const conditional = hexSource(6, {
  '0,0': '1',
  '1,0': '>',
  '1,1': '!',
  '2,2': '@',
});

const printHi = hexSource(11, {
  '0,0': '8',
  '1,0': '}',
  '2,0': '9',
  '3,0': '{',
  '4,0': '*',
  '5,0': ';',
  '6,0': '}',
  '7,0': '1',
  '8,0': '{',
  '9,0': '+',
  '10,0': ';',
  '11,0': '@',
});

export const hexagonyCartridge: LanguageCartridge<HexagonyMachineState> = {
  id: 'hexagony',
  name: 'Hexagony',
  category: 'esoteric',
  difficulty: 'mind-bending',
  dsaConceptTag: 'Hexagonal Grids & 6-Way Vectors',
  summary:
    'Hexagony folds source into a hexagon and walks it with a six-way instruction pointer. Memory is a small ring, and arithmetic combines the current cell with the next one.',
  dsaTakeaway:
    'Hexagonal grids use axial coordinates instead of rows and columns. A six-direction pointer plus mirrors is a compact way to encode control flow in geometry.',
  cheatSheet: [
    {
      command: 'E SE SW W NW NE',
      label: 'Six directions',
      description: 'The instruction pointer moves along one of six hex edges.',
      trySnippet: hexMath,
      displaySnippet: 'start facing E',
    },
    {
      command: '/ \\ _ |',
      label: 'Mirrors',
      description: 'Reflect the pointer using the hex geometry.',
      trySnippet: mirrorBounce,
      displaySnippet: 'bounce between | mirrors',
    },
    {
      command: '< >',
      label: 'Conditional turns',
      description: 'Turn based on the sign of the current memory cell.',
      trySnippet: conditional,
      displaySnippet: 'positive turns right',
    },
    {
      command: '0-9 + - * :',
      label: 'Memory arithmetic',
      description: 'Digits set the current cell. Arithmetic uses the next cell in the pointer direction.',
      trySnippet: hexMath,
      displaySnippet: '2 } 3 { +',
    },
    {
      command: '{ } "',
      label: 'Memory pointer',
      description: 'Move around the six-cell ring or reverse its direction.',
      trySnippet: hexMath,
      displaySnippet: '{ } changes the cell',
    },
    {
      command: '! ; @',
      label: 'Output and halt',
      description: 'Print an integer, print a character, or stop.',
      trySnippet: printHi,
      displaySnippet: 'prints HI',
    },
  ],
  examples: [
    {
      id: 'mirror-bounce',
      title: 'Mirror Bounce Loop',
      description: 'Two vertical mirrors keep reversing the pointer until the step limit.',
      code: mirrorBounce,
    },
    {
      id: 'hex-math',
      title: 'Hex Arithmetic (2 + 3)',
      description: 'Store 2, move the memory pointer, store 3, move back, add, and print 5.',
      code: hexMath,
    },
    {
      id: 'conditional',
      title: 'Conditional Fork (< / >)',
      description: 'A positive memory cell makes > turn southeast into an output and halt.',
      code: conditional,
    },
    {
      id: 'print-hi',
      title: 'Print "HI"',
      description: 'Build 72 and print H, then add 1 and print I.',
      code: printHi,
    },
  ],
  compileTrace: compileHexagonyTrace,
  StageComponent: HexagonyStage,
};
