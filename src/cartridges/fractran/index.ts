import type { LanguageCartridge } from '../../types/cartridge';
import { FractranStage } from './FractranStage';
import { compileFractranTrace, type FractranMachineState } from './interpreter';

const addition = 'N = 72\n3/2';
const multiplication = 'N = 16\n3/2';
const primes = 'N = 2\n3/2, 5/3, 7/5';
const countdown = 'N = 64\n1/2';

export const fractranCartridge: LanguageCartridge<FractranMachineState> = {
  id: 'fractran',
  name: 'Fractran',
  category: 'esoteric',
  difficulty: 'intermediate',
  dsaConceptTag: 'Prime-Exponent Registers',
  summary:
    'Fractran is a whole program made of fractions. Starting from an integer N, it repeatedly multiplies by the first fraction that keeps the result an integer, and stops when none can.',
  dsaTakeaway:
    'By encoding state as prime exponents, each fraction becomes a set of register increments and decrements. It is a tiny rewriting machine that can simulate computation.',
  cheatSheet: [
    {
      command: 'N = 72',
      label: 'Starting integer',
      description: 'Set the initial value before the fraction list.',
      trySnippet: addition,
      displaySnippet: 'start N at 72',
    },
    {
      command: '3/2',
      label: 'A fraction rule',
      description: 'Multiply N by the fraction, but only when the result stays an integer.',
      trySnippet: addition,
      displaySnippet: 'move one factor of 2 into a factor of 3',
    },
    {
      command: 'first match',
      label: 'Rule order',
      description: 'The first applicable fraction runs. Later fractions wait.',
      trySnippet: primes,
      displaySnippet: '2 becomes 3, then 5, then 7',
    },
    {
      command: 'prime registers',
      label: 'Read the exponents',
      description: 'Each prime exponent is an independent counter.',
      trySnippet: addition,
      displaySnippet: 'watch 2^3 × 3^2 become 3^5',
    },
    {
      command: 'halt',
      label: 'Stop when none apply',
      description: 'The program ends when no fraction keeps N an integer.',
      trySnippet: countdown,
      displaySnippet: 'halve 64 until N is 1',
    },
  ],
  examples: [
    {
      id: 'addition',
      title: 'Addition (2^a × 3^b → 3^(a+b))',
      description:
        '72 is 2^3 × 3^2. Applying 3/2 three times turns every 2 into a 3, ending at 3^5 = 243.',
      code: addition,
    },
    {
      id: 'multiplication',
      title: 'Multiplication Machine',
      description:
        'Each step multiplies N by 3/2 while N is still even. The integer and its exponents grow together.',
      code: multiplication,
    },
    {
      id: 'prime-generator',
      title: 'Prime Generator Step',
      description:
        'N moves 2 → 3 → 5 → 7 because each fraction replaces one prime with the next. It halts at 7.',
      code: primes,
    },
    {
      id: 'halting-countdown',
      title: 'Halting Countdown',
      description:
        '1/2 halves N until it reaches 1. No fraction can divide an odd number, so the program halts.',
      code: countdown,
    },
  ],
  compileTrace: compileFractranTrace,
  StageComponent: FractranStage,
};
