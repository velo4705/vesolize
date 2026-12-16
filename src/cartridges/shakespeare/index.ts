import type { LanguageCartridge } from '../../types/cartridge';
import { ShakespeareStage } from './ShakespeareStage';
import { compileShakespeareTrace, type ShakespeareMachineState } from './interpreter';

const addition = `Romeo, a young man.
Juliet, a lady.

Act I: The garden.
Scene I: A quiet bench.

[Enter Romeo and Juliet]

Romeo:
You are as good as a hero.

Juliet:
You are as quiet as a flower.

Romeo:
You are the sum of yourself and Juliet.
Open your heart!`;

const printHi = `Romeo, a young man.
Juliet, a lady.

Act I: The garden.
Scene I: The meeting.

[Enter Romeo and Juliet]

Romeo:
You are as good as a hero.
You are as good as yourself.
You are as good as yourself.
You are as good as yourself.
You are as good as yourself.
You are as good as yourself.

Juliet:
You are as good as a hero.
You are as good as yourself.
You are as good as yourself.

Romeo:
You are the sum of yourself and Juliet.
Speak your mind!
You are the sum of yourself and a flower.
Speak your mind!`;

const countdown = `Romeo, a young man.

Act I: The balcony.
Scene I: Midnight.

[Enter Romeo]

Romeo:
You are as good as a hero.
You are as good as yourself.
You are the sum of yourself and a flower.
Open your heart!
You are the sum of yourself and a pig.
Open your heart!
You are the sum of yourself and a pig.
Open your heart!
You are the sum of yourself and a pig.
Open your heart!
You are the sum of yourself and a pig.
Open your heart!
You are the sum of yourself and a pig.
Open your heart!`;

const comparison = `Romeo, a young man.
Juliet, a lady.

Act I: The contest.
Scene I: The courtyard.

[Enter Romeo and Juliet]

Romeo:
You are as good as a hero.

Juliet:
You are as quiet as a flower.

Romeo:
Am I better than you?
If so, let us proceed to Scene II.
You are as good as a pig.
Open your heart!

Scene II: The victory.
You are as good as a hero.
Open your heart!`;

export const shakespeareCartridge: LanguageCartridge<ShakespeareMachineState> = {
  id: 'shakespeare',
  name: 'Shakespeare',
  category: 'esoteric',
  difficulty: 'intermediate',
  dsaConceptTag: 'Named Registers & Conditional Jumps',
  summary:
    'Shakespeare is a play-shaped language. Characters are named registers, stage directions move them in and out, and dramatic lines perform arithmetic and I/O.',
  dsaTakeaway:
    'A character table plus an on-stage set is a small virtual machine. Comparisons set a flag that later lines use to choose a scene, which is a conditional jump.',
  cheatSheet: [
    {
      command: '[Enter Romeo and Juliet]',
      label: 'Move characters on stage',
      description: 'Only characters on stage can act or be addressed.',
      trySnippet: addition,
      displaySnippet: 'enter two characters before a scene',
    },
    {
      command: 'You are as good as a hero.',
      label: 'Assign a value',
      description: 'Adjectives multiply and nouns supply 1, -1, or a character value.',
      trySnippet: addition,
      displaySnippet: 'good is x2, hero is 1',
    },
    {
      command: 'You are the sum of ... and ...',
      label: 'Add two operands',
      description: 'An extension for this playground: add a character or noun value to another.',
      trySnippet: addition,
      displaySnippet: 'sum yourself with Juliet',
    },
    {
      command: 'Speak your mind!',
      label: 'Print a character',
      description: 'Output the active character value as an ASCII character.',
      trySnippet: printHi,
      displaySnippet: 'prints HI',
    },
    {
      command: 'Open your heart!',
      label: 'Print a number',
      description: 'Output the active character value as a decimal number.',
      trySnippet: addition,
      displaySnippet: 'prints 3',
    },
    {
      command: 'Am I better than you?',
      label: 'Compare characters',
      description: 'Set the comparison flag by comparing the active character with another on stage.',
      trySnippet: comparison,
      displaySnippet: 'Romeo versus Juliet',
    },
    {
      command: 'If so, let us proceed to Scene II.',
      label: 'Conditional jump',
      description: 'Jump to a scene when the last comparison matches.',
      trySnippet: comparison,
      displaySnippet: 'branch on the comparison flag',
    },
  ],
  examples: [
    {
      id: 'romeo-juliet-addition',
      title: 'Romeo & Juliet Addition',
      description: 'Romeo is 2, Juliet is 1, and their sum prints as 3.',
      code: addition,
    },
    {
      id: 'print-hi',
      title: 'Print "HI"',
      description:
        'Doubling builds 64 and 8, their sum makes 72, and one more prints H then I.',
      code: printHi,
    },
    {
      id: 'act-countdown',
      title: 'Act I Countdown',
      description: 'Start at 5 and subtract a pig, which is worth -1, after each number.',
      code: countdown,
    },
    {
      id: 'comparison-jump',
      title: 'Comparison & Scene Jump',
      description:
        'Romeo is greater than Juliet, so the play skips to Scene II instead of printing -2.',
      code: comparison,
    },
  ],
  compileTrace: compileShakespeareTrace,
  StageComponent: ShakespeareStage,
};
