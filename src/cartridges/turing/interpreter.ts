import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export type TapeMove = 'L' | 'R' | 'S';

export interface TuringTransition {
  from: string;
  read: string;
  write: string;
  move: TapeMove;
  to: string;
  read2?: string;
  write2?: string;
  move2?: TapeMove;
}

export interface TuringTapeView {
  tape: Record<number, string>;
  head: number;
  minVisited: number;
  maxVisited: number;
}

export interface TuringAction {
  id: number;
  label: string;
  detail: string;
}

export interface TuringMachineState {
  tape: Record<number, string>;
  head: number;
  state: string;
  haltState: string;
  states: string[];
  transitions: TuringTransition[];
  minVisited: number;
  maxVisited: number;
  halted: boolean;
  lastAction: TuringAction | null;
  lastTransitionIndex?: number | null;
  tapes?: TuringTapeView[];
}

interface ParsedTransition extends TuringTransition {
  span: TokenSpan;
}

const BLANK = '_';

function readSymbol(tape: Record<number, string>, index: number): string {
  return tape[index] ?? BLANK;
}

function tapeString(tape: Record<number, string>, min: number, max: number): string {
  let text = '';
  for (let index = min; index <= max; index += 1) text += readSymbol(tape, index);
  return text;
}

export function compileTuringTrace(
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

  let tapeHeader: string | null = null;
  let startState: string | null = null;
  let haltState: string | null = null;
  const parsedTransitions: ParsedTransition[] = [];
  const seenRules = new Set<string>();

  for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
    const raw = lines[lineIndex];
    const withoutComment = raw.split(';')[0].trim();
    if (!withoutComment) continue;

    const header = withoutComment.match(/^(TAPE|START|HALT)\s*:\s*(.+)$/i);
    if (header) {
      const key = header[1].toUpperCase();
      const value = header[2].trim();
      if (key === 'TAPE') tapeHeader = value;
      if (key === 'START') startState = value;
      if (key === 'HALT') haltState = value;
      continue;
    }

    const transition = withoutComment.match(
      /^(\S+)\s+(\S+)\s*->\s*(\S+)\s+([LRS])\s+(\S+)$/i,
    );
    if (!transition) {
      const span = { from: offsets[lineIndex], to: offsets[lineIndex] + raw.length };
      return [
        {
          stepIndex: 0,
          activeSpan: span,
          narration: `I can't read this line: ${withoutComment}`,
          output: '',
          machineState: {
            tape: {},
            head: 0,
            state: 'q0',
            haltState: 'qHalt',
            states: [],
            transitions: [],
            minVisited: 0,
            maxVisited: 0,
            halted: false,
            lastAction: null,
          },
          isHalted: true,
          error: 'Transition lines look like: q0 1 -> 0 R q1',
        },
      ];
    }

    const from = transition[1];
    const read = transition[2];
    const write = transition[3];
    const move = transition[4].toUpperCase() as TapeMove;
    const to = transition[5];
    const key = `${from}\u0000${read}`;
    if (seenRules.has(key)) {
      return [
        {
          stepIndex: 0,
          activeSpan: { from: offsets[lineIndex], to: offsets[lineIndex] + raw.length },
          narration: `There are two rules for ${from} reading ${read}. Keep one.`,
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
          error: 'Duplicate transition',
        },
      ];
    }
    seenRules.add(key);
    parsedTransitions.push({
      from,
      read,
      write,
      move,
      to,
      span: { from: offsets[lineIndex], to: offsets[lineIndex] + raw.length },
    });
  }

  if (!startState || !haltState) {
    const message = 'Add START: and HALT: headers before the transition table.';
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

  const tapeSymbols = tapeHeader
    ? /\s/.test(tapeHeader)
      ? tapeHeader.split(/\s+/)
      : Array.from(tapeHeader)
    : [];
  const tape: Record<number, string> = {};
  tapeSymbols.forEach((symbol, index) => {
    if (symbol !== BLANK) tape[index] = symbol;
  });

  let head = 0;
  let state = startState;
  let minVisited = 0;
  let maxVisited = Math.max(0, tapeSymbols.length - 1);
  let halted = false;
  let output = '';
  let lastAction: TuringAction | null = null;
  let lastTransitionIndex: number | null = null;
  let executed = 0;

  const states = Array.from(
    new Set([
      startState,
      haltState,
      ...parsedTransitions.flatMap((transition) => [transition.from, transition.to]),
    ]),
  );
  const transitions = parsedTransitions.map(({ span: _span, ...transition }) => transition);

  const snapshot = (): TuringMachineState => ({
    tape: { ...tape },
    head,
    state,
    haltState,
    states,
    transitions,
    minVisited,
    maxVisited,
    halted,
    lastAction,
    lastTransitionIndex,
  });

  const startsHalted = state === haltState;
  if (startsHalted) output += `tape: ${tapeString(tape, minVisited, maxVisited)}\n`;

  const steps: ExecutionStep<TuringMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration: `The head starts on cell 0 in state ${state}. The tape is ${tapeSymbols.join('') || BLANK}.`,
      output,
      machineState: snapshot(),
      isHalted: startsHalted,
    },
  ];

  if (startsHalted) return steps;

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
    const read = readSymbol(tape, head);
    const ruleIndex = parsedTransitions.findIndex(
      (transition) => transition.from === state && transition.read === read,
    );

    if (ruleIndex === -1) {
      halted = true;
      const narration = `No rule for ${state} reading ${read}, so the machine halts.`;
      output += `tape: ${tapeString(tape, minVisited, maxVisited)}\n`;
      lastAction = { id: executed, label: 'halt', detail: narration };
      lastTransitionIndex = null;
      pushStep(null, narration, { isHalted: true });
      break;
    }

    const rule = parsedTransitions[ruleIndex];
    lastTransitionIndex = ruleIndex;
    if (rule.write === BLANK) delete tape[head];
    else tape[head] = rule.write;

    if (rule.move === 'L') head -= 1;
    if (rule.move === 'R') head += 1;
    minVisited = Math.min(minVisited, head);
    maxVisited = Math.max(maxVisited, head);
    state = rule.to;

    const moveLabel = rule.move === 'L' ? 'left' : rule.move === 'R' ? 'right' : 'stay';
    const narration = `${rule.from} reads ${read}, writes ${rule.write}, moves ${moveLabel}, and enters ${rule.to}.`;
    lastAction = {
      id: executed,
      label: `${rule.from} → ${rule.to}`,
      detail: narration,
    };

    if (state === haltState) {
      halted = true;
      output += `tape: ${tapeString(tape, minVisited, maxVisited)}\n`;
    }

    pushStep(rule.span, narration, halted ? { isHalted: true } : {});
    executed += 1;
  }

  if (!halted && executed >= limit) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true, error: message });
  }

  return steps;
}
