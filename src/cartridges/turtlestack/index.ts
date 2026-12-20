import type { LanguageCartridge } from '../../types/cartridge';
import { TurtleStackStage } from './TurtleStackStage';
import { compileTurtleStackTrace, type TurtleMachineState } from './interpreter';

const square = 'REP 4 [ 40 FD 90 RT ]';
const star = 'REP 5 [ 50 FD 144 RT ]';
const spiral = '10 REP 8 [ DUP FD 20 RT 10 ADD ]';
const dashed = 'REP 6 [ 20 FD PU 10 FD PD ]';

export const turtlestackCartridge: LanguageCartridge<TurtleMachineState> = {
  id: 'turtlestack',
  name: 'TurtleStack',
  category: 'esoteric',
  difficulty: 'beginner',
  dsaConceptTag: '2D Vector Graphics & Stack VM',
  summary:
    'TurtleStack is a stack-driven turtle. Numbers are parameters, words move or turn the turtle, and REP repeats a bracketed block.',
  dsaTakeaway:
    'A stack supplies arguments to drawing commands, so the same small VM can produce any path. The turtle state is just position, heading, and pen.',
  cheatSheet: [
    {
      command: '40',
      label: 'Push a parameter',
      description: 'Numbers go on the parameter stack.',
      trySnippet: square,
      displaySnippet: '40',
    },
    {
      command: 'FD / BK',
      label: 'Move',
      description: 'Move forward or backward by the top number.',
      trySnippet: square,
      displaySnippet: '40 FD',
    },
    {
      command: 'RT / LT',
      label: 'Turn',
      description: 'Turn right or left by the top number of degrees.',
      trySnippet: star,
      displaySnippet: '144 RT',
    },
    {
      command: 'PU / PD',
      label: 'Pen',
      description: 'Lift or lower the pen.',
      trySnippet: dashed,
      displaySnippet: 'PU ... PD',
    },
    {
      command: 'DUP / ADD',
      label: 'Stack math',
      description: 'Duplicate the top value or add the top two.',
      trySnippet: spiral,
      displaySnippet: 'DUP ... ADD',
    },
    {
      command: 'REP n [ ... ]',
      label: 'Repeat',
      description: 'Run the bracketed block n times.',
      trySnippet: square,
      displaySnippet: 'REP 4 [ ... ]',
    },
  ],
  examples: [
    {
      id: 'square',
      title: 'Glowing Square (REP 4)',
      description: 'Four forward-and-right-turn steps close a square.',
      code: square,
    },
    {
      id: 'star',
      title: '5-Pointed Star (144° Turns)',
      description: 'Five long edges at 144 degrees make a star.',
      code: star,
    },
    {
      id: 'spiral',
      title: 'Spiral Polygon (ADD Step)',
      description: 'Each pass draws the current step, then adds 10 to it.',
      code: spiral,
    },
    {
      id: 'dashed',
      title: 'Dashed Pen-Up Track',
      description: 'The pen lifts for the gap and lowers for the next dash.',
      code: dashed,
    },
  ],
  compileTrace: compileTurtleStackTrace,
  StageComponent: TurtleStackStage,
};
