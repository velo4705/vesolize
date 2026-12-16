import type { LanguageCartridge } from '../../types/cartridge';
import { LambdaStage } from './LambdaStage';
import { compileLambdaTrace, type LambdaMachineState } from './interpreter';

const churchOnePlusOne =
  '(\\m.\\n.\\f.\\x. m f (n f x)) (\\f.\\x. f x) (\\f.\\x. f x)';

export const lambdaCartridge: LanguageCartridge<LambdaMachineState> = {
  id: 'lambda',
  name: 'Lambda Calculus',
  category: 'low-level',
  difficulty: 'mind-bending',
  dsaConceptTag: 'AST Trees & Beta-Reduction',
  summary:
    'Lambda calculus has only variables, functions, and application. Computation is beta reduction: replace a parameter with its argument inside the function body.',
  dsaTakeaway:
    'Expressions form a tree, and reduction rewrites one subtree at a time. Alpha renaming prevents variable capture, the same scope problem compilers solve with unique names.',
  cheatSheet: [
    {
      command: '\\x. x',
      label: 'Identity',
      description: 'A lambda binds one name in its body.',
      trySnippet: '\\x. x',
    },
    {
      command: 'f a',
      label: 'Application',
      description: 'Application is left-associative and written by adjacency.',
      trySnippet: '(\\x. x) a',
    },
    {
      command: '(λx. M) N',
      label: 'Beta redex',
      description: 'A lambda applied to an argument can be reduced by substitution.',
      trySnippet: '(\\x. x) a',
    },
    {
      command: 'α-renaming',
      label: 'Avoid capture',
      description: 'Rename a bound variable when the argument has the same free name.',
      trySnippet: '(\\x.\\y. x) y',
    },
    {
      command: 'normal order',
      label: 'Reduce the outermost first',
      description: 'The argument is only evaluated when the function body needs it.',
      trySnippet: '(\\x. y) ((\\z. z z) (\\z. z z))',
    },
    {
      command: 'Church numerals',
      label: 'Encode numbers as functions',
      description: 'A numeral repeats a function n times.',
      trySnippet: churchOnePlusOne,
    },
  ],
  examples: [
    {
      id: 'identity',
      title: 'Identity Application (\\x. x) a',
      description: 'The identity function returns its argument unchanged.',
      code: '(\\x. x) a',
    },
    {
      id: 'church-true',
      title: 'Church Boolean TRUE',
      description: 'TRUE chooses its first argument and ignores the second.',
      code: '(\\x.\\y. x) a b',
    },
    {
      id: 'church-one-plus-one',
      title: 'Church Numeral 1 + 1',
      description: 'PLUS applied to ONE and ONE reduces to the Church numeral for 2.',
      code: churchOnePlusOne,
    },
    {
      id: 'self-application',
      title: 'Self-Application',
      description: 'A function applied to itself, then simplified by normal-order reduction.',
      code: '(\\x. x x) (\\y. y)',
    },
  ],
  compileTrace: compileLambdaTrace,
  StageComponent: LambdaStage,
};
