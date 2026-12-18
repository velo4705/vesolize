import type { LanguageCartridge } from '../../types/cartridge';
import { RockstarStage } from './RockstarStage';
import { compileRockstarTrace, type RockMachineState } from './interpreter';

const poetic = `Put a lovestruck ladykiller into Tommy
Shout Tommy`;

const buildKnock = `Put 5 into my heart
Build my heart up
Build my heart up
Knock my heart down
Shout my heart`;

const ballad = `Put 3 into the tears
If the tears is greater than 2
  Shout "LOUD"
Else
  Shout "quiet"`;

const fizzbuzz = `Put 1 into the verse
While the verse is less than 6
  If the verse is 3
    Shout "Fizz"
  Else
    If the verse is 5
      Shout "Buzz"
    Else
      Shout the verse
  Build the verse up`;

export const rockstarCartridge: LanguageCartridge<RockMachineState> = {
  id: 'rockstar',
  name: 'Rockstar',
  category: 'esoteric',
  difficulty: 'intermediate',
  dsaConceptTag: 'Poetic-Literal Lexing & Variables',
  summary:
    'Rockstar is a line-based language wrapped in rock lyrics. Poetic number literals turn word lengths into digits, and ordinary statements assign, compare, loop, and shout values.',
  dsaTakeaway:
    'The lexer has to decide when a phrase is a variable and when it is a number. Multi-word names and context-sensitive literals are why parsing natural-looking syntax is harder than it looks.',
  cheatSheet: [
    {
      command: 'a lovestruck ladykiller',
      label: 'Poetic number literal',
      description: 'Each word becomes its letter count mod 10. 1, 10, 10 becomes 100.',
      trySnippet: poetic,
      displaySnippet: '1 10 10 -> 100',
    },
    {
      command: 'my heart',
      label: 'Common variable',
      description: 'Variable names can be several words.',
      trySnippet: buildKnock,
      displaySnippet: 'my heart',
    },
    {
      command: 'Put ... into ...',
      label: 'Assignment',
      description: 'Store an expression in a variable.',
      trySnippet: buildKnock,
      displaySnippet: 'Put 5 into my heart',
    },
    {
      command: 'Build up / Knock down',
      label: 'Increment and decrement',
      description: 'Add or subtract one from a variable.',
      trySnippet: buildKnock,
      displaySnippet: 'Build my heart up',
    },
    {
      command: 'If / Else',
      label: 'Conditional',
      description: 'Indented lines belong to the branch.',
      trySnippet: ballad,
      displaySnippet: 'If the tears is greater than 2',
    },
    {
      command: 'While',
      label: 'Loop',
      description: 'Repeat an indented body while the condition holds.',
      trySnippet: fizzbuzz,
      displaySnippet: 'While the verse is less than 6',
    },
    {
      command: 'Shout',
      label: 'Output',
      description: 'Print an expression to the amp console.',
      trySnippet: poetic,
      displaySnippet: 'Shout Tommy',
    },
  ],
  examples: [
    {
      id: 'poetic-decoder',
      title: 'Poetic Number Decoder',
      description: 'Word lengths 1, 10, 10 become 100, then Tommy shouts it.',
      code: poetic,
    },
    {
      id: 'build-knock',
      title: 'Build Up & Knock Down',
      description: 'A multi-word variable goes 5 to 6 to 7 to 6.',
      code: buildKnock,
    },
    {
      id: 'conditional-ballad',
      title: 'Conditional Ballad',
      description: '3 is greater than 2, so the true branch shouts LOUD.',
      code: ballad,
    },
    {
      id: 'fizzbuzz-chorus',
      title: 'FizzBuzz Chorus',
      description: 'A five-beat loop prints 1, 2, Fizz, 4, Buzz.',
      code: fizzbuzz,
    },
  ],
  compileTrace: compileRockstarTrace,
  StageComponent: RockstarStage,
};
