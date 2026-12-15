import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export interface BctAction {
  id: number;
  label: string;
  detail: string;
  consumed: number;
  appended: number;
}

export interface BctMachineState {
  program: number[];
  programPointer: number;
  data: number[];
  tick: number;
  lastAction: BctAction | null;
  halted: boolean;
}

function parseBits(
  text: string,
  mode: 'program' | 'data',
): { bits: number[]; spans: TokenSpan[]; error?: string; span?: TokenSpan } {
  const bits: number[] = [];
  const spans: TokenSpan[] = [];

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (/\s/.test(char)) continue;
    if (char !== '0' && char !== '1') {
      return {
        bits,
        spans,
        error:
          mode === 'program'
            ? `BCT programs use only 0 and 1. Found "${char}" at character ${index + 1}.`
            : `The data queue uses only 0 and 1. Found "${char}" at character ${index + 1}.`,
        span: { from: index, to: index + 1 },
      };
    }
    bits.push(Number(char));
    spans.push({ from: index, to: index + 1 });
  }

  return { bits, spans };
}

export function compileBctTrace(
  code: string,
  input = '',
  maxSteps = 5000,
): ExecutionStep<BctMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const programResult = parseBits(code, 'program');
  const dataResult = parseBits(input, 'data');

  const emptyState = (): BctMachineState => ({
    program: [...programResult.bits],
    programPointer: 0,
    data: [...dataResult.bits],
    tick: 0,
    lastAction: null,
    halted: false,
  });

  if (programResult.error) {
    return [
      {
        stepIndex: 0,
        activeSpan: programResult.span ?? null,
        narration: `I can't run this yet: ${programResult.error}`,
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: programResult.error,
      },
    ];
  }

  if (dataResult.error) {
    return [
      {
        stepIndex: 0,
        activeSpan: null,
        narration: `I can't run this yet: ${dataResult.error}`,
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: dataResult.error,
      },
    ];
  }

  if (programResult.bits.length === 0) {
    const message = 'The program is empty. Add at least one 0 or 1.';
    return [
      {
        stepIndex: 0,
        activeSpan: null,
        narration: message,
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: message,
      },
    ];
  }

  const program = [...programResult.bits];
  const programSpans = programResult.spans;
  const data = [...dataResult.bits];
  let pointer = 0;
  let tick = 0;
  let lastAction: BctAction | null = null;
  let halted = data.length === 0;
  let executed = 0;

  const snapshot = (): BctMachineState => ({
    program: [...program],
    programPointer: pointer,
    data: [...data],
    tick,
    lastAction,
    halted,
  });

  const steps: ExecutionStep<BctMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        data.length === 0
          ? 'The data queue is empty, so the machine is already halted.'
          : `The program ring has ${program.length} bit${program.length === 1 ? '' : 's'}, and the data queue starts with ${data.join('')}.`,
      output: '',
      machineState: snapshot(),
      isHalted: halted,
    },
  ];

  if (halted) return steps;

  const pushStep = (
    span: TokenSpan | null,
    narration: string,
    extras: { isHalted?: boolean; error?: string } = {},
  ) => {
    steps.push({
      stepIndex: steps.length,
      activeSpan: span,
      narration,
      output: '',
      machineState: snapshot(),
      ...extras,
    });
  };

  while (data.length > 0 && executed < limit) {
    const commandPointer = pointer;
    const command = program[commandPointer];
    const front = data[0];
    const nextPointer = (commandPointer + 1) % program.length;
    let narration = '';
    let appended = 0;
    let consumed = 0;

    if (command === 0) {
      data.shift();
      consumed = 1;
      narration = `Program bit 0: remove the front data bit (${front}).`;
    } else {
      const bit = program[nextPointer];
      if (front === 1) {
        data.push(bit);
        appended = 1;
        narration = `Program bit 1: the front data bit is 1, so append ${bit}. The front bit stays.`;
      } else {
        narration = 'Program bit 1: the front data bit is 0, so append nothing.';
      }
    }

    pointer = nextPointer;
    tick += 1;
    halted = data.length === 0;
    lastAction = {
      id: executed,
      label: String(command),
      detail: narration,
      consumed,
      appended,
    };

    pushStep(programSpans[commandPointer] ?? null, narration, halted ? { isHalted: true } : {});
    executed += 1;
  }

  if (!halted && executed >= limit) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true, error: message });
  }

  return steps;
}
