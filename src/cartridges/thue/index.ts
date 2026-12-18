import type { LanguageCartridge } from '../../types/cartridge';
import { ThueStage } from './ThueStage';
import { compileThueTrace, type ThueMachineState } from './interpreter';

const binary = `1$::=$0
0$::=1
$::=1
::=
1011$`;

const parens = `()::=
::=
(())`;

const unary = `+1::=1+
+::=
::=
111+11`;

const hello = `start::=~Hello World!
::=
start`;

export const thueCartridge: LanguageCartridge<ThueMachineState> = {
  id: 'thue',
  name: 'Thue',
  category: 'esoteric',
  difficulty: 'beginner',
  dsaConceptTag: 'String Rewriting & Formal Grammars',
  summary:
    "Thue is a string rewriting system. It repeatedly finds a rule's left side in the data and replaces it with the right side, and can print text from a rule that starts with ~.",
  dsaTakeaway:
    'Rewriting is a formal grammar in motion. The data string is the state, the rules are transitions, and termination happens when none apply.',
  cheatSheet: [
    {
      command: 'lhs::=rhs',
      label: 'A rewrite rule',
      description: 'Find lhs in the data and replace it with rhs.',
      trySnippet: binary,
      displaySnippet: '1$::=$0',
    },
    {
      command: '::=',
      label: 'Separator',
      description: 'Rules come first, then a line with exactly ::=, then the starting data.',
      trySnippet: binary,
      displaySnippet: 'rules\\n::=\\ndata',
    },
    {
      command: '~text',
      label: 'Print from the right side',
      description: 'A right side starting with ~ prints the rest and inserts nothing.',
      trySnippet: hello,
      displaySnippet: 'start::=~Hello World!',
    },
    {
      command: 'leftmost',
      label: 'Deterministic matching',
      description: 'The leftmost matching rule occurrence fires first.',
      trySnippet: unary,
      displaySnippet: '111+11',
    },
    {
      command: 'halt',
      label: 'No match remains',
      description: 'The program ends when no rule matches the data.',
      trySnippet: parens,
      displaySnippet: '(())',
    },
    {
      command: '::= (empty rhs)',
      label: 'Delete a substring',
      description: 'An empty right side removes the matched text.',
      trySnippet: parens,
      displaySnippet: '()::=',
    },
  ],
  examples: [
    {
      id: 'binary-increment',
      title: 'Binary Incrementer',
      description:
        'The $ marker carries left through 1s, flipping them to 0, until a 0 becomes 1. 1011 becomes 1100.',
      code: binary,
    },
    {
      id: 'parens-validator',
      title: 'Parentheses Validator',
      description: 'Each () pair is deleted until the string is empty or no rule matches.',
      code: parens,
    },
    {
      id: 'unary-addition',
      title: 'Unary Addition (111+11)',
      description: 'The plus moves right across the ones, then disappears: 11111.',
      code: unary,
    },
    {
      id: 'hello-printer',
      title: 'Hello World Printer (~)',
      description: 'The start symbol rewrites into a printing rule.',
      code: hello,
    },
  ],
  compileTrace: compileThueTrace,
  StageComponent: ThueStage,
};
