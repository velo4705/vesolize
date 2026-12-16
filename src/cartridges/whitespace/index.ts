import type { LanguageCartridge } from '../../types/cartridge';
import { WhitespaceStage } from './WhitespaceStage';
import {
  compileWhitespaceTrace,
  displayWhitespace,
  type WhitespaceMachineState,
} from './interpreter';

const S = ' ';
const T = '\t';
const L = '\n';

function encodeNumber(value: number): string {
  const sign = value < 0 ? T : S;
  const magnitude = Math.abs(value).toString(2);
  const bits = magnitude === '0' ? '' : magnitude;
  return `${sign}${bits
    .split('')
    .map((bit) => (bit === '1' ? T : S))
    .join('')}${L}`;
}

function encodeLabel(bits: string): string {
  return `${bits
    .split('')
    .map((bit) => (bit === 'T' ? T : S))
    .join('')}${L}`;
}

const push = (value: number) => `${S}${S}${encodeNumber(value)}`;
const dup = `${S}${L}${S}`;
const add = `${T}${S}${S}${S}`;
const sub = `${T}${S}${S}${T}`;
const mul = `${T}${S}${S}${L}`;
const store = `${T}${T}${S}`;
const retrieve = `${T}${T}${T}`;
const mark = (bits: string) => `${L}${S}${S}${encodeLabel(bits)}`;
const jump = (bits: string) => `${L}${S}${L}${encodeLabel(bits)}`;
const jumpZero = (bits: string) => `${L}${T}${S}${encodeLabel(bits)}`;
const end = `${L}${L}${L}`;
const printChar = `${T}${L}${S}${S}`;
const printNumber = `${T}${L}${S}${T}`;

const countdown =
  push(5) +
  mark('S') +
  dup +
  printNumber +
  push(1) +
  sub +
  dup +
  jumpZero('T') +
  jump('S') +
  mark('T') +
  end;

const heapDemo = `${push(0)}${push(42)}${store}${push(0)}${retrieve}${printNumber}`;

export const whitespaceCartridge: LanguageCartridge<WhitespaceMachineState> = {
  id: 'whitespace',
  name: 'Whitespace',
  category: 'esoteric',
  difficulty: 'intermediate',
  dsaConceptTag: 'Invisible Lexing + Stack & Heap',
  summary:
    'Whitespace uses only spaces, tabs, and line feeds as code. Everything else is a comment, so the program is invisible until you visualize the whitespace.',
  dsaTakeaway:
    'The lexer throws away most of the input and keeps three token types. The runtime then uses a stack for values and a heap for addressable storage, the same pair many interpreters and virtual machines provide.',
  acceptsInput: true,
  inputLabel: 'Input',
  inputPlaceholder: 'Text for read instructions',
  inputHint: 'The read character and read number instructions consume this buffer.',
  cheatSheet: [
    {
      command: '[SPC][SPC]',
      label: 'Push a number',
      description: 'Push a signed binary number. Space is positive, tab is negative.',
      trySnippet: push(7) + printNumber,
      displaySnippet: displayWhitespace(push(7) + printNumber),
    },
    {
      command: '[SPC][LF][SPC]',
      label: 'Duplicate',
      description: 'Copy the top stack value.',
      trySnippet: push(6) + dup + mul + printNumber,
      displaySnippet: displayWhitespace(push(6) + dup + mul + printNumber),
    },
    {
      command: '[TAB][SPC][SPC][SPC]',
      label: 'Add',
      description: 'Pop two numbers and push their sum.',
      trySnippet: push(5) + push(3) + add + printNumber,
      displaySnippet: displayWhitespace(push(5) + push(3) + add + printNumber),
    },
    {
      command: '[TAB][TAB][SPC]',
      label: 'Heap store',
      description: 'Pop a value and an address, then store the value in the heap.',
      trySnippet: heapDemo,
      displaySnippet: displayWhitespace(heapDemo),
    },
    {
      command: '[TAB][TAB][TAB]',
      label: 'Heap retrieve',
      description: 'Pop an address and push its heap value, or 0 if unset.',
      trySnippet: heapDemo,
      displaySnippet: displayWhitespace(heapDemo),
    },
    {
      command: '[LF][SPC][SPC]',
      label: 'Mark a label',
      description: 'Labels are whitespace sequences ended by a line feed.',
      trySnippet: countdown,
      displaySnippet: displayWhitespace(countdown),
    },
    {
      command: '[LF][TAB][SPC]',
      label: 'Jump if zero',
      description: 'Pop a value and jump when it is zero.',
      trySnippet: countdown,
      displaySnippet: displayWhitespace(countdown),
    },
    {
      command: '[TAB][LF][SPC][S]',
      label: 'Print character',
      description: 'Pop a character code and print it.',
      trySnippet: push(65) + printChar,
      displaySnippet: displayWhitespace(push(65) + printChar),
    },
  ],
  examples: [
    {
      id: 'push-print',
      title: 'Push & Print Number',
      description: 'Push 65 onto the stack and print it as a decimal number.',
      code: push(65) + printNumber,
    },
    {
      id: 'heap-store',
      title: 'Heap Store & Retrieve',
      description: 'Store 42 at heap address 0, read it back, and print it.',
      code: heapDemo,
    },
    {
      id: 'print-hi',
      title: 'Print "HI"',
      description: 'Print the characters with codes 72 and 73.',
      code: push(72) + printChar + push(73) + printChar,
    },
    {
      id: 'countdown',
      title: 'Countdown Loop',
      description: 'Print 5 down to 1 using a label, a conditional jump, and an unconditional jump.',
      code: countdown,
    },
  ],
  compileTrace: compileWhitespaceTrace,
  StageComponent: WhitespaceStage,
};
