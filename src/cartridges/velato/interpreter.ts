import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export interface VelatoAction {
  id: number;
  label: string;
  detail: string;
}

export interface VelatoMachineState {
  rootNote: string;
  rootValue: number;
  currentNote: string | null;
  currentValue: number | null;
  interval: number | null;
  command: string | null;
  stack: number[];
  lastAction: VelatoAction | null;
  halted: boolean;
}

interface Note {
  text: string;
  value: number;
  from: number;
  to: number;
}

const NOTE_OFFSETS: Record<string, number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

function parseNote(text: string, from: number, to: number): Note | null {
  const match = text.match(/^([A-G])(#|b)?(-?\d+)$/i);
  if (!match) return null;
  const base = NOTE_OFFSETS[match[1].toUpperCase()];
  if (base === undefined) return null;
  const accidental = match[2] === '#' ? 1 : match[2] === 'b' ? -1 : 0;
  const octave = Number(match[3]);
  return {
    text,
    value: 12 * (octave + 1) + base + accidental,
    from,
    to,
  };
}

function parseNotes(code: string): { notes?: Note[]; error?: string; span?: TokenSpan } {
  const notes: Note[] = [];
  const pattern = /\S+/g;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(code)) !== null) {
    const note = parseNote(match[0].replace(/,$/, ''), match.index, match.index + match[0].length);
    if (!note) {
      return {
        notes,
        error: `I can't read the note "${match[0]}". Use names like C4, F#4, or Bb3.`,
        span: { from: match.index, to: match.index + match[0].length },
      };
    }
    notes.push(note);
  }

  if (notes.length === 0) return { notes, error: 'Add a note sequence like C4 E4 G4.' };
  return { notes };
}

function commandName(interval: number): string {
  if (interval === 2) return 'push next interval';
  if (interval === 4) return 'add';
  if (interval === 5) return 'subtract';
  if (interval === 7) return 'multiply';
  if (interval === 9) return 'print char';
  if (interval === 11) return 'print number';
  if (interval === 12) return 'reset root';
  return 'no mapping';
}

function emptyState(): VelatoMachineState {
  return {
    rootNote: 'C4',
    rootValue: 60,
    currentNote: null,
    currentValue: null,
    interval: null,
    command: null,
    stack: [],
    lastAction: null,
    halted: false,
  };
}

export function compileVelatoTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<VelatoMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const parsed = parseNotes(code);

  if (parsed.error || !parsed.notes) {
    return [
      {
        stepIndex: 0,
        activeSpan: parsed.span ?? null,
        narration: `I can't play this yet: ${parsed.error ?? 'bad note sequence'}`,
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  const notes = parsed.notes;
  let rootNote = notes[0].text;
  let rootValue = notes[0].value;
  let currentNote: string | null = null;
  let currentValue: number | null = null;
  let interval: number | null = null;
  let command: string | null = null;
  const stack: number[] = [];
  let output = '';
  let lastAction: VelatoAction | null = null;
  let halted = false;
  let executed = 0;

  const snapshot = (): VelatoMachineState => ({
    rootNote,
    rootValue,
    currentNote,
    currentValue,
    interval,
    command,
    stack: [...stack],
    lastAction,
    halted,
  });

  const steps: ExecutionStep<VelatoMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: { from: notes[0].from, to: notes[0].to },
      narration: `${notes[0].text} is the command root. Every later note is measured in semitones from it.`,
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

  const pop = (): number => stack.pop() ?? 0;

  let index = 1;
  while (index < notes.length && executed < limit) {
    const note = notes[index];
    interval = note.value - rootValue;
    currentNote = note.text;
    currentValue = note.value;
    command = commandName(interval);
    let span: TokenSpan = { from: note.from, to: note.to };
    let narration = '';

    if (interval === 2) {
      const data = notes[index + 1];
      if (!data) {
        const message = 'The push command needs one more note to use as its number.';
        lastAction = { id: executed, label: 'push', detail: message };
        pushStep(span, message, { isHalted: true, error: message });
        return steps;
      }
      const value = data.value - rootValue;
      stack.push(value);
      span = { from: note.from, to: data.to };
      narration = `Interval +2 pushes the next note's interval, ${value}, onto the stack.`;
      index += 2;
    } else if (interval === 4 || interval === 5 || interval === 7) {
      const b = pop();
      const a = pop();
      const result = interval === 4 ? a + b : interval === 5 ? a - b : a * b;
      stack.push(result);
      narration = `${a} ${interval === 4 ? '+' : interval === 5 ? '-' : '*'} ${b} = ${result}.`;
      index += 1;
    } else if (interval === 9 || interval === 11) {
      const value = pop();
      if (interval === 9) {
        output += String.fromCharCode(value & 255);
        narration = `Print character code ${value & 255}.`;
      } else {
        output += `${value}`;
        narration = `Print the number ${value}.`;
      }
      index += 1;
    } else if (interval === 12) {
      rootNote = note.text;
      rootValue = note.value;
      narration = `Octave reset. ${rootNote} is now the command root.`;
      index += 1;
    } else {
      narration = `Interval +${interval} has no command in this subset. Skip it.`;
      index += 1;
    }

    lastAction = {
      id: executed,
      label: command,
      detail: narration,
    };
    pushStep(span, narration);
    executed += 1;
  }

  if (executed >= limit) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true, error: message });
    return steps;
  }

  halted = true;
  pushStep(null, 'The melody ends.', { isHalted: true });
  return steps;
}
