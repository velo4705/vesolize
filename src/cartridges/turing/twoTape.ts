import type { ExecutionStep, TokenSpan } from '../../types/cartridge';
import type {
  TapeMove,
  TuringAction,
  TuringMachineState,
  TuringTransition,
} from './interpreter';

const BLANK = '_';

interface TwoTapeRule extends TuringTransition {
  read2: string;
  write2: string;
  move2: TapeMove;
  span: TokenSpan;
}

function readSymbol(tape: Record<number, string>, index: number): string {
  return tape[index] ?? BLANK;
}

function tapeText(tape: Record<number, string>, min: number, max: number): string {
  let text = '';
  for (let index = min; index <= max; index += 1) text += readSymbol(tape, index);
  return text;
}

function parseTape(value: string | null): string[] {
  if (!value) return [];
  return /\s/.test(value) ? value.split(/\s+/) : Array.from(value);
}

export function compileTwoTapeTuringTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<TuringMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const lines = code.split('\n');
  const offsets: number[] = [];
  let offset = 0;
  for (const line of lines) {
    offsets.push(offset);
    offset += line.length + 1;
  }

  let tape1Header: string | null = null;
  let tape2Header: string | null = null;
  let startState: string | null = null;
  let haltState: string | null = null;
  const rules: TwoTapeRule[] = [];
  const seen = new Set<string>();

  for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
    const raw = lines[lineIndex];
    const line = raw.split(';')[0].trim();
    if (!line) continue;
    const span = { from: offsets[lineIndex], to: offsets[lineIndex] + raw.length };

    const header = line.match(/^(TAPE1|TAPE2|TAPE|START|HALT)\s*:\s*(.*)$/i);
    if (header) {
      const key = header[1].toUpperCase();
      if (key === 'TAPE1' || key === 'TAPE') tape1Header = header[2].trim();
      if (key === 'TAPE2') tape2Header = header[2].trim();
      if (key === 'START') startState = header[2].trim();
      if (key === 'HALT') haltState = header[2].trim();
      continue;
    }

    const rule = line.match(
      /^(\S+)\s+(\S+)\s+(\S+)\s*->\s*(\S+)\s+([LRS])\s+(\S+)\s+([LRS])\s+(\S+)$/i,
    );
    if (!rule) {
      return [
        {
          stepIndex: 0,
          activeSpan: span,
          narration: `I can't read this two-tape rule: ${line}`,
          output: '',
          machineState: {
            tape: {},
            head: 0,
            state: startState ?? 'q0',
            haltState: haltState ?? 'qHalt',
            states: [],
            transitions: [],
            minVisited: 0,
            maxVisited: 0,
            halted: false,
            lastAction: null,
          },
          isHalted: true,
          error: 'Two-tape rules look like: q0 1 0 -> 1 R 0 L q1',
        },
      ];
    }

    const key = `${rule[1]}\u0000${rule[2]}\u0000${rule[3]}`;
    if (seen.has(key)) {
      return [
        {
          stepIndex: 0,
          activeSpan: span,
          narration: `There are two rules for ${rule[1]} reading ${rule[2]} and ${rule[3]}.`,
          output: '',
          machineState: {
            tape: {},
            head: 0,
            state: startState ?? 'q0',
            haltState: haltState ?? 'qHalt',
            states: [],
            transitions: [],
            minVisited: 0,
            maxVisited: 0,
            halted: false,
            lastAction: null,
          },
          isHalted: true,
          error: 'Duplicate two-tape transition',
        },
      ];
    }
    seen.add(key);
    rules.push({
      from: rule[1],
      read: rule[2],
      read2: rule[3],
      write: rule[4],
      move: rule[5].toUpperCase() as TapeMove,
      write2: rule[6],
      move2: rule[7].toUpperCase() as TapeMove,
      to: rule[8],
      span,
    });
  }

  if (!startState || !haltState) {
    const message = 'Add START: and HALT: headers before the two-tape rules.';
    return [
      {
        stepIndex: 0,
        activeSpan: null,
        narration: message,
        output: '',
        machineState: {
          tape: {},
          head: 0,
          state: startState ?? 'q0',
          haltState: haltState ?? 'qHalt',
          states: [],
          transitions: [],
          minVisited: 0,
          maxVisited: 0,
          halted: false,
          lastAction: null,
        },
        isHalted: true,
        error: message,
      },
    ];
  }

  const tape1: Record<number, string> = {};
  const tape2: Record<number, string> = {};
  const symbols1 = parseTape(tape1Header);
  const symbols2 = parseTape(tape2Header);
  symbols1.forEach((symbol, index) => {
    if (symbol !== BLANK) tape1[index] = symbol;
  });
  symbols2.forEach((symbol, index) => {
    if (symbol !== BLANK) tape2[index] = symbol;
  });

  let head1 = 0;
  let head2 = 0;
  let min1 = 0;
  let max1 = Math.max(0, symbols1.length - 1);
  let min2 = 0;
  let max2 = Math.max(0, symbols2.length - 1);
  let state = startState;
  let halted = false;
  let output = '';
  let lastAction: TuringAction | null = null;
  let lastTransitionIndex: number | null = null;
  let executed = 0;

  const transitions: TuringTransition[] = rules.map((rule) => ({
    from: rule.from,
    read: rule.read,
    write: rule.write,
    move: rule.move,
    to: rule.to,
    read2: rule.read2,
    write2: rule.write2,
    move2: rule.move2,
  }));
  const states = Array.from(
    new Set([
      startState,
      haltState,
      ...rules.flatMap((rule) => [rule.from, rule.to]),
    ]),
  );

  const tapeViews = () => [
    { tape: { ...tape1 }, head: head1, minVisited: min1, maxVisited: max1 },
    { tape: { ...tape2 }, head: head2, minVisited: min2, maxVisited: max2 },
  ];

  const snapshot = (): TuringMachineState => ({
    tape: { ...tape1 },
    head: head1,
    state,
    haltState,
    states,
    transitions,
    minVisited: min1,
    maxVisited: max1,
    halted,
    lastAction,
    lastTransitionIndex,
    tapes: tapeViews(),
  });

  const steps: ExecutionStep<TuringMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration: `Two tapes are loaded. Head 1 is at 0 and head 2 is at 0. State is ${state}.`,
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

  while (!halted && executed < limit) {
    const read1 = readSymbol(tape1, head1);
    const read2 = readSymbol(tape2, head2);
    const ruleIndex = rules.findIndex(
      (rule) => rule.from === state && rule.read === read1 && rule.read2 === read2,
    );

    if (ruleIndex === -1) {
      halted = true;
      output += `tape1: ${tapeText(tape1, min1, max1)}\ntape2: ${tapeText(tape2, min2, max2)}\n`;
      lastAction = {
        id: executed,
        label: 'halt',
        detail: `No rule for ${state} reading ${read1} and ${read2}.`,
      };
      pushStep(null, lastAction.detail, { isHalted: true });
      break;
    }

    const rule = rules[ruleIndex];
    lastTransitionIndex = ruleIndex;
    if (rule.write === BLANK) delete tape1[head1];
    else tape1[head1] = rule.write;
    if (rule.write2 === BLANK) delete tape2[head2];
    else tape2[head2] = rule.write2;

    if (rule.move === 'L') head1 -= 1;
    if (rule.move === 'R') head1 += 1;
    if (rule.move2 === 'L') head2 -= 1;
    if (rule.move2 === 'R') head2 += 1;
    min1 = Math.min(min1, head1);
    max1 = Math.max(max1, head1);
    min2 = Math.min(min2, head2);
    max2 = Math.max(max2, head2);
    state = rule.to;

    if (state === haltState) {
      halted = true;
      output += `tape1: ${tapeText(tape1, min1, max1)}\ntape2: ${tapeText(tape2, min2, max2)}\n`;
    }

    lastAction = {
      id: executed,
      label: `${rule.from} → ${rule.to}`,
      detail: `${rule.from} reads ${read1}/${read2}, writes ${rule.write}/${rule.write2}, moves ${rule.move}/${rule.move2}.`,
    };
    pushStep(rule.span, lastAction.detail, halted ? { isHalted: true } : {});
    executed += 1;
  }

  if (!halted && executed >= limit) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true, error: message });
  }

  return steps;
}
