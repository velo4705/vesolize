import type { LanguageCartridge } from '../../types/cartridge';
import { ArnoldcStage } from './ArnoldcStage';
import { compileArnoldcTrace, type ArnoldMachineState } from './interpreter';

const math = `IT'S SHOWTIME
HEY CHRISTMAS TREE x
YOU SET US UP 2
GET TO THE CHOPPER x
HERE IS MY INVITATION 2
GET UP 3
YOU'RE FIRED 4
ENOUGH TALK
TALK TO THE HAND x
YOU HAVE BEEN TERMINATED`;

const branching = `IT'S SHOWTIME
HEY CHRISTMAS TREE x
YOU SET US UP 1
BECAUSE I'M GOING TO SAY PLEASE x
TALK TO THE HAND "YES"
BULLSHIT
TALK TO THE HAND "NO"
YOU HAVE NO RESPECT FOR LOGIC
YOU HAVE BEEN TERMINATED`;

const countdown = `IT'S SHOWTIME
HEY CHRISTMAS TREE n
YOU SET US UP 3
STICK AROUND n
TALK TO THE HAND n
GET TO THE CHOPPER n
HERE IS MY INVITATION n
GET DOWN 1
ENOUGH TALK
CHILL
YOU HAVE BEEN TERMINATED`;

const hasta = `IT'S SHOWTIME
TALK TO THE HAND "HASTA LA VISTA"
YOU HAVE BEEN TERMINATED`;

export const arnoldcCartridge: LanguageCartridge<ArnoldMachineState> = {
  id: 'arnoldc',
  name: 'ArnoldC',
  category: 'esoteric',
  difficulty: 'beginner',
  dsaConceptTag: 'Imperative Keyword VM',
  summary:
    'ArnoldC is an imperative keyword language shaped like action-movie one-liners. Every statement maps to a small VM instruction: declare, stage an accumulator, assign, branch, loop, print, or terminate.',
  dsaTakeaway:
    'The dramatic phrases are just tokens for a conventional imperative machine. The chopper is a staging register, and if/while blocks compile into jumps.',
  cheatSheet: [
    {
      command: "IT'S SHOWTIME",
      label: 'Start and end',
      description: 'Open the program. YOU HAVE BEEN TERMINATED closes it.',
      trySnippet: hasta,
      displaySnippet: "IT'S SHOWTIME ... TERMINATED",
    },
    {
      command: 'HEY CHRISTMAS TREE x',
      label: 'Declare a variable',
      description: 'The next YOU SET US UP initializes it.',
      trySnippet: math,
      displaySnippet: 'HEY CHRISTMAS TREE x',
    },
    {
      command: 'GET TO THE CHOPPER x',
      label: 'Stage an assignment',
      description: 'The chopper accumulates a value until ENOUGH TALK stores it.',
      trySnippet: math,
      displaySnippet: 'CHOPPER x',
    },
    {
      command: 'GET UP 3 / GET DOWN 1',
      label: 'Accumulator math',
      description: 'Add, subtract, or multiply inside the chopper.',
      trySnippet: math,
      displaySnippet: 'GET UP 3',
    },
    {
      command: 'BECAUSE ... SAY PLEASE x',
      label: 'If / else',
      description: 'BULLSHIT marks else. NO RESPECT FOR LOGIC closes it.',
      trySnippet: branching,
      displaySnippet: 'SAY PLEASE x',
    },
    {
      command: 'STICK AROUND n',
      label: 'While loop',
      description: 'Loop while the variable is nonzero. CHILL jumps back.',
      trySnippet: countdown,
      displaySnippet: 'STICK AROUND n',
    },
    {
      command: 'TALK TO THE HAND',
      label: 'Print',
      description: 'Print a number or a quoted string.',
      trySnippet: hasta,
      displaySnippet: 'TALK TO THE HAND "HASTA LA VISTA"',
    },
  ],
  examples: [
    {
      id: 'basic-math',
      title: 'Basic Math (CHOPPER)',
      description: '2 + 3 is 5, then 5 * 4 is 20.',
      code: math,
    },
    {
      id: 'branching',
      title: 'Branching (SAY PLEASE / BULLSHIT)',
      description: 'x is 1, so the true branch prints YES.',
      code: branching,
    },
    {
      id: 'countdown',
      title: 'Countdown (STICK AROUND)',
      description: 'The loop prints 3, 2, 1 and exits when n reaches 0.',
      code: countdown,
    },
    {
      id: 'hasta',
      title: 'Print "HASTA LA VISTA"',
      description: 'A string goes straight to the dramatic console.',
      code: hasta,
    },
  ],
  compileTrace: compileArnoldcTrace,
  StageComponent: ArnoldcStage,
};
