import type { LanguageCartridge } from '../../types/cartridge';
import { FalseStage } from './FalseStage';
import { compileFalseTrace, type FalseMachineState } from './interpreter';

const rotation = '1 2 3 \\ @ . . .';
const lambdaDemo = '[2 3 +]! .';
const countdown = '3 a: [a; 0 >] [a; . a; 1 - a:] #';
const printHi = '72 , 73 ,';

export const falseCartridge: LanguageCartridge<FalseMachineState> = {
  id: 'false',
  name: 'FALSE',
  category: 'esoteric',
  difficulty: 'mind-bending',
  dsaConceptTag: 'Stack-Based Lambda Execution',
  summary:
    'FALSE is a compact stack language. Numbers and lambda blocks share one stack, and single characters are operators that manipulate it.',
  dsaTakeaway:
    'Quoted blocks turn code into data, and ! and # execute that data. The stack plus a 26-slot variable map is a tiny virtual machine with higher-order control flow.',
  cheatSheet: [
    {
      command: '2 3 + .',
      label: 'Numbers and arithmetic',
      description: 'Integers push, and + - * / pop two and push the result.',
      trySnippet: '2 3 + .',
      displaySnippet: '2 3 + .',
    },
    {
      command: '$ % \\ @',
      label: 'Stack words',
      description: 'DUP, DROP, SWAP, and ROT.',
      trySnippet: rotation,
      displaySnippet: '1 2 3 \\ @ . . .',
    },
    {
      command: '[ ... ]',
      label: 'Lambda block',
      description: 'A bracketed block is a value until something executes it.',
      trySnippet: lambdaDemo,
      displaySnippet: '[2 3 +]',
    },
    {
      command: '!',
      label: 'Execute a block',
      description: 'Pop a lambda block and run it.',
      trySnippet: lambdaDemo,
      displaySnippet: '[2 3 +]!',
    },
    {
      command: '#',
      label: 'While loop',
      description: 'Pop a body block and a condition block. Repeat while the condition is nonzero.',
      trySnippet: countdown,
      displaySnippet: '[cond] [body] #',
    },
    {
      command: 'a: a;',
      label: 'Variables',
      description: 'Store into a letter with : and fetch it with ;.',
      trySnippet: countdown,
      displaySnippet: '3 a: a; .',
    },
    {
      command: '. ,',
      label: 'Output',
      description: 'Dot prints an integer. Comma prints an ASCII character.',
      trySnippet: printHi,
      displaySnippet: '72 , 73 ,',
    },
  ],
  examples: [
    {
      id: 'stack-rotation',
      title: 'Stack Rotation (@ & \\)',
      description: 'Swap the top two, rotate the top three, then print 1 2 3.',
      code: rotation,
    },
    {
      id: 'lambda-execution',
      title: 'Lambda Execution ([2 3 +]!)',
      description: 'The block is data until ! runs it. Its 5 stays on the stack for the dot.',
      code: lambdaDemo,
    },
    {
      id: 'countdown-while',
      title: 'Countdown While Loop (#)',
      description: 'The condition block checks a > 0. The body prints a and decrements it.',
      code: countdown,
    },
    {
      id: 'print-hi',
      title: 'Print "HI"',
      description: 'Push the ASCII codes for H and I and print each as a character.',
      code: printHi,
    },
  ],
  compileTrace: compileFalseTrace,
  StageComponent: FalseStage,
};
