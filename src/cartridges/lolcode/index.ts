import type { LanguageCartridge } from '../../types/cartridge';
import { LolcodeStage } from './LolcodeStage';
import { compileLolcodeTrace, type LolMachineState } from './interpreter';

const fizzbuzz = `HAI 1.2
I HAS A i ITZ 1
IM IN YR fb UPPIN YR i TIL BOTH SAEM i AN 16
  BOTH SAEM 0 AN MOD OF i AN 15
  O RLY?
    YA RLY
      VISIBLE "FizzBuzz"
    NO WAI
      BOTH SAEM 0 AN MOD OF i AN 3
      O RLY?
        YA RLY
          VISIBLE "Fizz"
        NO WAI
          BOTH SAEM 0 AN MOD OF i AN 5
          O RLY?
            YA RLY
              VISIBLE "Buzz"
            NO WAI
              VISIBLE i
          OIC
      OIC
  OIC
IM OUTTA YR fb
KTHXBYE`;

export const lolcodeCartridge: LanguageCartridge<LolMachineState> = {
  id: 'lolcode',
  name: 'LOLCODE',
  category: 'esoteric',
  difficulty: 'intermediate',
  featuredRank: 10,
  dsaConceptTag: 'Dynamic Variables & Branching',
  summary:
    'LOLCODE is a playful language with dynamic variables, prefix expressions, and block-based branching. Values are created when you declare them and can change type as the program runs.',
  dsaTakeaway:
    'A variable is a named slot in a map, and a branch is a jump chosen by the latest condition. The interpreter keeps IT as an implicit result register, the same way many stack and expression machines do.',
  cheatSheet: [
    {
      command: 'I HAS A x ITZ 5',
      label: 'Declare a variable',
      description: 'Create a named slot with an optional starting value.',
      trySnippet: 'HAI 1.2\nI HAS A x ITZ 5\nVISIBLE x\nKTHXBYE',
    },
    {
      command: 'x R expr',
      label: 'Assign',
      description: 'Replace the value in an existing variable.',
      trySnippet: 'HAI 1.2\nI HAS A x ITZ 1\nx R SUM OF x AN 2\nVISIBLE x\nKTHXBYE',
    },
    {
      command: 'SUM OF / DIFF OF / PRODUKT OF',
      label: 'Prefix arithmetic',
      description: 'Operators come first, then two operands separated by AN.',
      trySnippet:
        'HAI 1.2\nVISIBLE SUM OF 2 AN 3\nVISIBLE DIFF OF 9 AN 4\nVISIBLE PRODUKT OF 6 AN 7\nKTHXBYE',
    },
    {
      command: 'MOD OF',
      label: 'Remainder',
      description: 'The remainder after division, useful for FizzBuzz.',
      trySnippet: 'HAI 1.2\nVISIBLE MOD OF 17 AN 5\nKTHXBYE',
    },
    {
      command: 'BOTH SAEM',
      label: 'Compare',
      description: 'Return WIN when two values are equal and LOSE otherwise.',
      trySnippet:
        'HAI 1.2\nBOTH SAEM 3 AN 3\nO RLY?\n  YA RLY\n    VISIBLE "same"\n  NO WAI\n    VISIBLE "different"\nOIC\nKTHXBYE',
    },
    {
      command: 'O RLY?',
      label: 'Branch on IT',
      description: 'YA RLY runs when IT is true. NO WAI runs otherwise.',
      trySnippet:
        'HAI 1.2\nBOTH SAEM 1 AN 2\nO RLY?\n  YA RLY\n    VISIBLE "true"\n  NO WAI\n    VISIBLE "false"\nOIC\nKTHXBYE',
    },
    {
      command: 'IM IN YR ...',
      label: 'Loop',
      description: 'UPPIN or NERFIN a variable, with TIL or WILE as the condition.',
      trySnippet:
        'HAI 1.2\nI HAS A i ITZ 1\nIM IN YR count UPPIN YR i TIL BOTH SAEM i AN 4\n  VISIBLE i\nIM OUTTA YR count\nKTHXBYE',
    },
    {
      command: 'VISIBLE',
      label: 'Print',
      description: 'Write an expression to the terminal with a newline.',
      trySnippet: 'HAI 1.2\nVISIBLE "hello"\nKTHXBYE',
    },
  ],
  examples: [
    {
      id: 'declare-add-fish',
      title: 'Declare & Add Fish',
      description: 'Declare fish as 3, then replace it with fish + 4.',
      code: 'HAI 1.2\nI HAS A fish ITZ 3\nfish R SUM OF fish AN 4\nVISIBLE fish\nKTHXBYE',
    },
    {
      id: 'cat-mood',
      title: 'Cat Mood Check (O RLY?)',
      description: 'BOTH SAEM puts WIN or LOSE in IT, and O RLY? picks a branch.',
      code: 'HAI 1.2\nI HAS A mood ITZ "happy"\nBOTH SAEM mood AN "happy"\nO RLY?\n  YA RLY\n    VISIBLE "purr"\n  NO WAI\n    VISIBLE "hiss"\nOIC\nKTHXBYE',
    },
    {
      id: 'count-loop',
      title: 'Count to 5 Loop',
      description: 'UPPIN adds one to i after each pass. TIL stops when i reaches 6.',
      code: 'HAI 1.2\nI HAS A i ITZ 1\nIM IN YR count UPPIN YR i TIL BOTH SAEM i AN 6\n  VISIBLE i\nIM OUTTA YR count\nKTHXBYE',
    },
    {
      id: 'fizzbuzz-lite',
      title: 'FizzBuzz Lite',
      description:
        'Nested O RLY? blocks check 15, then 3, then 5. Everything else prints the number.',
      code: fizzbuzz,
    },
  ],
  compileTrace: compileLolcodeTrace,
  StageComponent: LolcodeStage,
};
