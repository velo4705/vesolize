import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

type CharTest = (char: string) => boolean;

interface BaseNode {
  span: TokenSpan;
}

type RegexNode =
  | (BaseNode & { type: 'literal'; value: string })
  | (BaseNode & { type: 'dot' })
  | (BaseNode & { type: 'class'; test: CharTest; label: string })
  | (BaseNode & { type: 'anchor-start' })
  | (BaseNode & { type: 'anchor-end' })
  | (BaseNode & { type: 'sequence'; items: RegexNode[] })
  | (BaseNode & { type: 'alternation'; options: RegexNode[] })
  | (BaseNode & {
      type: 'repeat';
      node: RegexNode;
      min: number;
      max: number;
      greedy: boolean;
    });

class RegexError extends Error {
  span: TokenSpan;

  constructor(message: string, span: TokenSpan) {
    super(message);
    this.span = span;
  }
}

function rangeTest(from: string, to: string): CharTest {
  const start = from.charCodeAt(0);
  const end = to.charCodeAt(0);
  return (char) => char.charCodeAt(0) >= start && char.charCodeAt(0) <= end;
}

function digitTest(char: string): boolean {
  return /\d/.test(char);
}
function wordTest(char: string): boolean {
  return /\w/.test(char);
}
function spaceTest(char: string): boolean {
  return /\s/.test(char);
}

class RegexParser {
  private pattern: string;
  private index = 0;

  constructor(pattern: string) {
    this.pattern = pattern;
  }

  parse(): RegexNode {
    const node = this.parseAlternation();
    if (this.index < this.pattern.length) {
      throw new RegexError(
        `Unexpected "${this.pattern[this.index]}".`,
        { from: this.index, to: this.index + 1 },
      );
    }
    return node;
  }

  private peek(): string | undefined {
    return this.pattern[this.index];
  }

  private parseAlternation(): RegexNode {
    const options = [this.parseSequence()];
    while (this.peek() === '|') {
      this.index += 1;
      options.push(this.parseSequence());
    }
    if (options.length === 1) return options[0];
    return {
      type: 'alternation',
      options,
      span: {
        from: options[0].span.from,
        to: options[options.length - 1].span.to,
      },
    };
  }

  private parseSequence(): RegexNode {
    const items: RegexNode[] = [];
    const start = this.index;
    while (
      this.index < this.pattern.length &&
      this.pattern[this.index] !== '|' &&
      this.pattern[this.index] !== ')'
    ) {
      items.push(this.parseRepeat());
    }

    if (items.length === 0) {
      return { type: 'sequence', items: [], span: { from: start, to: start } };
    }
    if (items.length === 1) return items[0];
    return {
      type: 'sequence',
      items,
      span: { from: items[0].span.from, to: items[items.length - 1].span.to },
    };
  }

  private parseRepeat(): RegexNode {
    let node = this.parseAtom();
    const char = this.peek();

    if (char === '*' || char === '+' || char === '?' || char === '{') {
      const start = this.index;
      let min = 0;
      let max = Number.POSITIVE_INFINITY;

      if (char === '*') {
        min = 0;
        this.index += 1;
      } else if (char === '+') {
        min = 1;
        this.index += 1;
      } else if (char === '?') {
        max = 1;
        this.index += 1;
      } else {
        const close = this.pattern.indexOf('}', this.index);
        if (close === -1) {
          throw new RegexError('A counted repeat is missing its closing }.', {
            from: this.index,
            to: this.index + 1,
          });
        }
        const inner = this.pattern.slice(this.index + 1, close);
        const parts = inner.split(',');
        if (parts.length > 2 || parts[0] === '' || !/^\d+$/.test(parts[0])) {
          throw new RegexError('Counted repeats look like {2}, {2,}, or {2,4}.', {
            from: this.index,
            to: close + 1,
          });
        }
        min = Number(parts[0]);
        if (parts.length === 1) {
          max = min;
        } else if (parts[1] === '') {
          max = Number.POSITIVE_INFINITY;
        } else if (/^\d+$/.test(parts[1])) {
          max = Number(parts[1]);
        } else {
          throw new RegexError('Counted repeats look like {2}, {2,}, or {2,4}.', {
            from: this.index,
            to: close + 1,
          });
        }
        if (max < min) {
          throw new RegexError('The upper repeat count is smaller than the lower count.', {
            from: this.index,
            to: close + 1,
          });
        }
        this.index = close + 1;
      }

      let greedy = true;
      if (this.peek() === '?') {
        greedy = false;
        this.index += 1;
      }

      node = {
        type: 'repeat',
        node,
        min,
        max,
        greedy,
        span: { from: node.span.from, to: this.index },
      };
      void start;
    }

    return node;
  }

  private parseAtom(): RegexNode {
    const start = this.index;
    const char = this.peek();

    if (char === undefined) {
      throw new RegexError('The pattern ends where a token was expected.', {
        from: start,
        to: start,
      });
    }

    if (char === '(') {
      this.index += 1;
      const inner = this.parseAlternation();
      if (this.peek() !== ')') {
        throw new RegexError('This group is missing its closing ).', {
          from: start,
          to: this.index,
        });
      }
      this.index += 1;
      return inner;
    }

    if (char === '[') return this.parseClass();

    if (char === '\\') {
      this.index += 1;
      const escaped = this.peek();
      if (escaped === undefined) {
        throw new RegexError('A backslash needs a character after it.', {
          from: start,
          to: this.index,
        });
      }
      this.index += 1;
      const span = { from: start, to: this.index };
      if (escaped === 'd') return { type: 'class', test: digitTest, label: '\\d (digit)', span };
      if (escaped === 'D') {
        return { type: 'class', test: (value) => !digitTest(value), label: '\\D (not digit)', span };
      }
      if (escaped === 'w') return { type: 'class', test: wordTest, label: '\\w (word char)', span };
      if (escaped === 'W') {
        return { type: 'class', test: (value) => !wordTest(value), label: '\\W (not word)', span };
      }
      if (escaped === 's') return { type: 'class', test: spaceTest, label: '\\s (space)', span };
      if (escaped === 'S') {
        return { type: 'class', test: (value) => !spaceTest(value), label: '\\S (not space)', span };
      }
      if (escaped === 'n') return { type: 'literal', value: '\n', span };
      if (escaped === 't') return { type: 'literal', value: '\t', span };
      if (escaped === 'r') return { type: 'literal', value: '\r', span };
      return { type: 'literal', value: escaped, span };
    }

    this.index += 1;
    const span = { from: start, to: this.index };
    if (char === '.') return { type: 'dot', span };
    if (char === '^') return { type: 'anchor-start', span };
    if (char === '$') return { type: 'anchor-end', span };
    if (char === '*' || char === '+' || char === '?' || char === '{') {
      throw new RegexError(`Nothing to repeat before "${char}".`, span);
    }
    return { type: 'literal', value: char, span };
  }

  private parseClass(): RegexNode {
    const start = this.index;
    this.index += 1;
    let negated = false;
    if (this.peek() === '^') {
      negated = true;
      this.index += 1;
    }

    const tests: CharTest[] = [];
    let first = true;

    while (this.index < this.pattern.length && (this.pattern[this.index] !== ']' || first)) {
      first = false;
      const char = this.pattern[this.index];

      if (char === '\\') {
        this.index += 1;
        const escaped = this.pattern[this.index];
        if (escaped === undefined) {
          throw new RegexError('A class escape needs a character.', {
            from: start,
            to: this.index,
          });
        }
        this.index += 1;
        if (escaped === 'd') tests.push(digitTest);
        else if (escaped === 'w') tests.push(wordTest);
        else if (escaped === 's') tests.push(spaceTest);
        else if (escaped === 'n') tests.push((value) => value === '\n');
        else if (escaped === 't') tests.push((value) => value === '\t');
        else tests.push((value) => value === escaped);
        continue;
      }

      this.index += 1;
      if (this.pattern[this.index] === '-' && this.pattern[this.index + 1] !== ']') {
        this.index += 1;
        let endChar = this.pattern[this.index];
        if (endChar === '\\') {
          this.index += 1;
          endChar = this.pattern[this.index];
        }
        if (endChar === undefined) {
          throw new RegexError('A class range needs an ending character.', {
            from: start,
            to: this.index,
          });
        }
        this.index += 1;
        if (char.charCodeAt(0) > endChar.charCodeAt(0)) {
          throw new RegexError('The start of a class range must come before its end.', {
            from: start,
            to: this.index,
          });
        }
        tests.push(rangeTest(char, endChar));
      } else {
        tests.push((value) => value === char);
      }
    }

    if (this.pattern[this.index] !== ']') {
      throw new RegexError('This character class is missing its closing ].', {
        from: start,
        to: this.index,
      });
    }
    this.index += 1;
    const label = this.pattern.slice(start, this.index);

    return {
      type: 'class',
      test: (char) => {
        const matched = tests.some((test) => test(char));
        return negated ? !matched : matched;
      },
      label,
      span: { from: start, to: this.index },
    };
  }
}

type PatchField = 'out' | 'out1' | 'out2';

interface Patch {
  index: number;
  field: PatchField;
}

interface Instruction {
  type: 'char' | 'split' | 'jmp' | 'anchor' | 'match';
  span: TokenSpan;
  label: string;
  out?: number;
  out1?: number;
  out2?: number;
  test?: CharTest;
  anchor?: 'start' | 'end';
}

interface Fragment {
  start: number;
  outs: Patch[];
}

class NfaCompiler {
  program: Instruction[] = [];

  private emit(instruction: Instruction): number {
    this.program.push(instruction);
    return this.program.length - 1;
  }

  private patch(outs: Patch[], target: number) {
    for (const patch of outs) {
      const instruction = this.program[patch.index];
      instruction[patch.field] = target;
    }
  }

  private concat(left: Fragment, right: Fragment): Fragment {
    this.patch(left.outs, right.start);
    return { start: left.start, outs: right.outs };
  }

  compile(node: RegexNode): Fragment {
    switch (node.type) {
      case 'literal': {
        const index = this.emit({
          type: 'char',
          span: node.span,
          label: `literal ${JSON.stringify(node.value)}`,
          test: (char) => char === node.value,
        });
        return { start: index, outs: [{ index, field: 'out' }] };
      }
      case 'dot': {
        const index = this.emit({
          type: 'char',
          span: node.span,
          label: 'any character',
          test: (char) => char !== '\n',
        });
        return { start: index, outs: [{ index, field: 'out' }] };
      }
      case 'class': {
        const index = this.emit({
          type: 'char',
          span: node.span,
          label: node.label,
          test: node.test,
        });
        return { start: index, outs: [{ index, field: 'out' }] };
      }
      case 'anchor-start': {
        const index = this.emit({
          type: 'anchor',
          anchor: 'start',
          span: node.span,
          label: 'start of string',
        });
        return { start: index, outs: [{ index, field: 'out' }] };
      }
      case 'anchor-end': {
        const index = this.emit({
          type: 'anchor',
          anchor: 'end',
          span: node.span,
          label: 'end of string',
        });
        return { start: index, outs: [{ index, field: 'out' }] };
      }
      case 'sequence': {
        if (node.items.length === 0) {
          const index = this.emit({
            type: 'jmp',
            span: node.span,
            label: 'empty',
          });
          return { start: index, outs: [{ index, field: 'out' }] };
        }
        let fragment = this.compile(node.items[0]);
        for (let index = 1; index < node.items.length; index += 1) {
          fragment = this.concat(fragment, this.compile(node.items[index]));
        }
        return fragment;
      }
      case 'alternation': {
        let fragment = this.compile(node.options[node.options.length - 1]);
        for (let index = node.options.length - 2; index >= 0; index -= 1) {
          const option = this.compile(node.options[index]);
          const splitIndex = this.emit({
            type: 'split',
            span: node.span,
            label: 'alternation',
          });
          this.program[splitIndex].out1 = option.start;
          this.program[splitIndex].out2 = fragment.start;
          fragment = {
            start: splitIndex,
            outs: [...option.outs, ...fragment.outs],
          };
        }
        return fragment;
      }
      case 'repeat':
        return this.compileRepeat(node);
      default:
        return this.compile(node);
    }
  }

  private compileRepeat(node: Extract<RegexNode, { type: 'repeat' }>): Fragment {
    if (node.max === 0) {
      const index = this.emit({ type: 'jmp', span: node.span, label: 'skip repeat' });
      return { start: index, outs: [{ index, field: 'out' }] };
    }

    let fragment: Fragment | null = null;

    for (let count = 0; count < node.min; count += 1) {
      const copy = this.compile(node.node);
      fragment = fragment ? this.concat(fragment, copy) : copy;
    }

    if (node.max === Number.POSITIVE_INFINITY) {
      const star = this.compileStar(node.node, node.span, node.greedy);
      fragment = fragment ? this.concat(fragment, star) : star;
    } else {
      for (let count = node.min; count < node.max; count += 1) {
        const optional = this.compileOptional(node.node, node.span, node.greedy);
        fragment = fragment ? this.concat(fragment, optional) : optional;
      }
    }

    if (fragment) return fragment;
    const index = this.emit({ type: 'jmp', span: node.span, label: 'empty repeat' });
    return { start: index, outs: [{ index, field: 'out' }] };
  }

  private compileStar(node: RegexNode, span: TokenSpan, greedy: boolean): Fragment {
    const splitIndex = this.emit({ type: 'split', span, label: 'repeat' });
    const body = this.compile(node);
    this.patch(body.outs, splitIndex);
    if (greedy) this.program[splitIndex].out1 = body.start;
    else this.program[splitIndex].out2 = body.start;

    return {
      start: splitIndex,
      outs: [{ index: splitIndex, field: greedy ? 'out2' : 'out1' }],
    };
  }

  private compileOptional(node: RegexNode, span: TokenSpan, greedy: boolean): Fragment {
    const splitIndex = this.emit({ type: 'split', span, label: 'optional' });
    const body = this.compile(node);
    if (greedy) this.program[splitIndex].out1 = body.start;
    else this.program[splitIndex].out2 = body.start;

    return {
      start: splitIndex,
      outs: [...body.outs, { index: splitIndex, field: greedy ? 'out2' : 'out1' }],
    };
  }
}

export type RegexStatus =
  | 'idle'
  | 'advance'
  | 'branch'
  | 'fail'
  | 'match'
  | 'nomatch';

export interface RegexAction {
  id: number;
  label: string;
  detail: string;
}

export interface RegexMachineState {
  pattern: string;
  text: string;
  pos: number;
  start: number;
  status: RegexStatus;
  activeSpan: TokenSpan | null;
  backtrackCount: number;
  threadDepth: number;
  matchRange: { start: number; end: number } | null;
  result: boolean | null;
  lastAction: RegexAction | null;
}

export function compileRegexTrace(
  code: string,
  input = '',
  maxSteps = 5000,
): ExecutionStep<RegexMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const pattern = code;
  const text = input;

  let ast: RegexNode;
  try {
    ast = new RegexParser(pattern).parse();
  } catch (error) {
    const regexError =
      error instanceof RegexError
        ? error
        : new RegexError('The pattern could not be parsed.', { from: 0, to: 0 });
    const state: RegexMachineState = {
      pattern,
      text,
      pos: 0,
      start: 0,
      status: 'idle',
      activeSpan: regexError.span,
      backtrackCount: 0,
      threadDepth: 0,
      matchRange: null,
      result: null,
      lastAction: null,
    };
    return [
      {
        stepIndex: 0,
        activeSpan: regexError.span,
        narration: `I can't run this regex: ${regexError.message}`,
        output: '',
        machineState: state,
        isHalted: true,
        error: regexError.message,
      },
    ];
  }

  const compiler = new NfaCompiler();
  const fragment = compiler.compile(ast);
  const matchIndex = compiler.program.length;
  compiler.program.push({ type: 'match', span: ast.span, label: 'accept' });
  const patch = (outs: Patch[], target: number) => {
    for (const item of outs) {
      compiler.program[item.index][item.field] = target;
    }
  };
  patch(fragment.outs, matchIndex);

  let pos = 0;
  let start = 0;
  let status: RegexStatus = 'idle';
  let activeSpan: TokenSpan | null = null;
  let backtrackCount = 0;
  let threadDepth = 0;
  let matchRange: { start: number; end: number } | null = null;
  let result: boolean | null = null;
  let lastAction: RegexAction | null = null;
  let output = '';
  let executed = 0;

  const snapshot = (): RegexMachineState => ({
    pattern,
    text,
    pos,
    start,
    status,
    activeSpan,
    backtrackCount,
    threadDepth,
    matchRange: matchRange ? { ...matchRange } : null,
    result,
    lastAction,
  });

  const steps: ExecutionStep<RegexMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration: `Match ${JSON.stringify(pattern)} against ${JSON.stringify(text)}. The engine tries a start position, then backtracks when a path fails.`,
      output,
      machineState: snapshot(),
    },
  ];

  const pushStep = (
    span: TokenSpan | null,
    narration: string,
    extras: { isHalted?: boolean; error?: string } = {},
  ) => {
    steps.push({
      stepIndex: steps.length,
      activeSpan: span,
      narration,
      output,
      machineState: snapshot(),
      ...extras,
    });
  };

  for (start = 0; start <= text.length; start += 1) {
    const stack: Array<{ pc: number; pos: number }> = [{ pc: fragment.start, pos: start }];
    const seen = new Set<string>();

    while (stack.length > 0) {
      if (executed >= limit) {
        const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
        pushStep(null, message, { isHalted: true, error: message });
        return steps;
      }

      const thread = stack.pop() as { pc: number; pos: number };
      if (thread.pc < 0 || thread.pc >= compiler.program.length) continue;
      const key = `${thread.pc}:${thread.pos}`;
      if (seen.has(key)) continue;
      seen.add(key);

      const instruction = compiler.program[thread.pc];
      activeSpan = instruction.span;
      pos = thread.pos;
      threadDepth = stack.length;

      let narration = '';
      let spanForStep: TokenSpan | null = instruction.span;

      if (instruction.type === 'char') {
        const char = text[thread.pos];
        const matched =
          char !== undefined && (instruction.test ? instruction.test(char) : false);
        if (matched) {
          status = 'advance';
          pos = thread.pos + 1;
          stack.push({ pc: instruction.out ?? -1, pos });
          narration = `${instruction.label} matches ${JSON.stringify(char)}. Move to position ${pos}.`;
        } else {
          status = 'fail';
          backtrackCount += 1;
          narration = `${instruction.label} does not match ${char === undefined ? 'the end of the string' : JSON.stringify(char)}. Backtrack.`;
        }
      } else if (instruction.type === 'split') {
        status = 'branch';
        stack.push({ pc: instruction.out2 ?? -1, pos: thread.pos });
        stack.push({ pc: instruction.out1 ?? -1, pos: thread.pos });
        narration = 'Try one branch now and keep the other on the backtracking stack.';
      } else if (instruction.type === 'jmp') {
        status = 'branch';
        stack.push({ pc: instruction.out ?? -1, pos: thread.pos });
        narration = 'Jump to the next state.';
      } else if (instruction.type === 'anchor') {
        const ok =
          instruction.anchor === 'start' ? thread.pos === 0 : thread.pos === text.length;
        if (ok) {
          status = 'advance';
          stack.push({ pc: instruction.out ?? -1, pos: thread.pos });
          narration = `${instruction.label} matches at position ${thread.pos}.`;
        } else {
          status = 'fail';
          backtrackCount += 1;
          narration = `${instruction.label} fails at position ${thread.pos}. Backtrack.`;
        }
      } else {
        status = 'match';
        result = true;
        matchRange = { start, end: thread.pos };
        pos = thread.pos;
        output += `match: ${JSON.stringify(text.slice(start, thread.pos))} at ${start} to ${thread.pos}\n`;
        narration = `Accept. The match is ${JSON.stringify(text.slice(start, thread.pos))} from ${start} to ${thread.pos}.`;
        lastAction = {
          id: executed,
          label: 'accept',
          detail: narration,
        };
        threadDepth = stack.length;
        pushStep(spanForStep, narration, { isHalted: true });
        return steps;
      }

      threadDepth = stack.length;
      lastAction = {
        id: executed,
        label: instruction.label,
        detail: narration,
      };
      pushStep(spanForStep, narration);
      executed += 1;
    }
  }

  status = 'nomatch';
  result = false;
  output += 'no match\n';
  pushStep(null, `No match for ${JSON.stringify(pattern)} in ${JSON.stringify(text)}.`, {
    isHalted: true,
  });

  return steps;
}
