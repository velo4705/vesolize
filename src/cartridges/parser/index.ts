import type { LanguageCartridge } from '../../types/cartridge';
import { ParserStage } from './ParserStage';
import { compileParserTrace, type ParserMachineState } from './interpreter';

export const parserCartridge: LanguageCartridge<ParserMachineState> = {
  id: 'parser',
  name: 'Lexer & Pratt Parser',
  category: 'low-level',
  difficulty: 'intermediate',
  dsaConceptTag: 'Tokenization & AST Trees',
  summary:
    'This cartridge lexes an expression into typed tokens, then builds an AST with operator precedence. You see the token ribbon, the two parse stacks, and the tree as they form.',
  dsaTakeaway:
    'Lexing turns characters into tokens, and precedence parsing turns tokens into a tree. Binding power decides which operator grabs its operands first, which is the core of expression compilers.',
  cheatSheet: [
    {
      command: 'NUMBER',
      label: 'A number token',
      description: 'A run of digits becomes one NUMBER token.',
      trySnippet: '3 + 4 * 2',
      displaySnippet: '3 + 4 * 2',
    },
    {
      command: '+ - * /',
      label: 'Arithmetic operators',
      description: 'Multiplication binds tighter than addition.',
      trySnippet: '3 + 4 * 2',
      displaySnippet: '3 + 4 * 2',
    },
    {
      command: '^',
      label: 'Power',
      description: 'Power is right-associative and binds tighter than multiplication.',
      trySnippet: '-2 ^ 3 + 5',
      displaySnippet: '-2 ^ 3 + 5',
    },
    {
      command: '( )',
      label: 'Grouping',
      description: 'Parentheses raise the binding power of everything inside.',
      trySnippet: '(3 + 4) * 2',
      displaySnippet: '(3 + 4) * 2',
    },
    {
      command: '&& || !',
      label: 'Boolean operators',
      description: 'Not binds tightest, then and, then or.',
      trySnippet: 'a && b || !c',
      displaySnippet: 'a && b || !c',
    },
    {
      command: '== != < >',
      label: 'Comparisons',
      description: 'Comparisons sit between boolean and arithmetic operators.',
      trySnippet: '3 + 4 == 7',
      displaySnippet: '3 + 4 == 7',
    },
  ],
  examples: [
    {
      id: 'precedence',
      title: 'Operator Precedence (3 + 4 * 2)',
      description: 'The star reduces before the plus, so the tree groups 4 * 2 first.',
      code: '3 + 4 * 2',
    },
    {
      id: 'parentheses',
      title: 'Parentheses Override ((3 + 4) * 2)',
      description: 'The grouped plus reduces first, then multiplies the result by 2.',
      code: '(3 + 4) * 2',
    },
    {
      id: 'power-unary',
      title: 'Nested Power & Unary (-2 ^ 3 + 5)',
      description: 'Unary minus, power, and plus compete through binding power.',
      code: '-2 ^ 3 + 5',
    },
    {
      id: 'boolean',
      title: 'Boolean Logic (a && b || !c)',
      description: 'Not binds first, then and, then or. Identifiers remain symbolic.',
      code: 'a && b || !c',
    },
  ],
  compileTrace: compileParserTrace,
  StageComponent: ParserStage,
};
