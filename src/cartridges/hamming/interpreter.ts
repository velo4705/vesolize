import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export interface HammingCheck {
  name: 'P1' | 'P2' | 'P4';
  positions: number[];
  parity: number;
  ok: boolean;
}

export interface HammingAction {
  id: number;
  label: string;
  detail: string;
}

export interface HammingMachineState {
  frame: number[];
  checks: HammingCheck[];
  command: 'ENCODE' | 'FLIP_BIT' | 'DECODE' | null;
  dataInput: string | null;
  syndrome: number | null;
  correctedIndex: number | null;
  flippedIndex: number | null;
  decoded: string | null;
  lastAction: HammingAction | null;
  halted: boolean;
}

type Command =
  | { kind: 'ENCODE'; data: string; span: TokenSpan }
  | { kind: 'FLIP_BIT'; position: number; span: TokenSpan }
  | { kind: 'DECODE'; span: TokenSpan };

const CHECK_DEFS: Array<{ name: 'P1' | 'P2' | 'P4'; positions: number[] }> = [
  { name: 'P1', positions: [1, 3, 5, 7] },
  { name: 'P2', positions: [2, 3, 6, 7] },
  { name: 'P4', positions: [4, 5, 6, 7] },
];

function parseCommands(code: string): {
  commands: Command[];
  error?: string;
  span?: TokenSpan;
} {
  const commands: Command[] = [];
  let offset = 0;
  for (const raw of code.split('\n')) {
    const line = raw.split(';')[0].trim();
    const span = { from: offset, to: offset + raw.length };
    offset += raw.length + 1;
    if (!line) continue;
    const encode = line.match(/^ENCODE\s+([01]{4})$/i);
    if (encode) {
      commands.push({ kind: 'ENCODE', data: encode[1], span });
      continue;
    }
    const flip = line.match(/^FLIP_BIT\s+([1-7])$/i);
    if (flip) {
      commands.push({ kind: 'FLIP_BIT', position: Number(flip[1]), span });
      continue;
    }
    if (/^DECODE$/i.test(line)) {
      commands.push({ kind: 'DECODE', span });
      continue;
    }
    return { commands, error: `Unknown Hamming command "${line}".`, span };
  }
  return { commands };
}

function checksFor(frame: number[]): HammingCheck[] {
  return CHECK_DEFS.map((definition) => {
    const parity = definition.positions.reduce(
      (value, position) => value ^ (frame[position - 1] ?? 0),
      0,
    );
    return { ...definition, parity, ok: parity === 0 };
  });
}

function emptyState(): HammingMachineState {
  return {
    frame: Array<number>(7).fill(0),
    checks: [],
    command: null,
    dataInput: null,
    syndrome: null,
    correctedIndex: null,
    flippedIndex: null,
    decoded: null,
    lastAction: null,
    halted: false,
  };
}

export function compileHammingTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<HammingMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const parsed = parseCommands(code);

  if (parsed.error) {
    return [
      {
        stepIndex: 0,
        activeSpan: parsed.span ?? null,
        narration: `I can't run this frame yet: ${parsed.error}`,
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  const frame = Array<number>(7).fill(0);
  let checks: HammingCheck[] = [];
  let command: HammingMachineState['command'] = null;
  let dataInput: string | null = null;
  let syndrome: number | null = null;
  let correctedIndex: number | null = null;
  let flippedIndex: number | null = null;
  let decoded: string | null = null;
  let lastAction: HammingAction | null = null;
  let halted = false;
  let executed = 0;

  const snapshot = (): HammingMachineState => ({
    frame: [...frame],
    checks: checks.map((check) => ({ ...check, positions: [...check.positions] })),
    command,
    dataInput,
    syndrome,
    correctedIndex,
    flippedIndex,
    decoded,
    lastAction,
    halted,
  });

  const steps: ExecutionStep<HammingMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'The 7-slot frame starts at 0. Positions 1, 2, and 4 are parity bits. Positions 3, 5, 6, and 7 hold data.',
      output: '',
      machineState: snapshot(),
    },
  ];

  const pushStep = (
    span: TokenSpan | null,
    detail: string,
    extras: { isHalted?: boolean } = {},
  ) => {
    lastAction = { id: executed, label: command ?? 'frame', detail };
    steps.push({
      stepIndex: steps.length,
      activeSpan: span,
      narration: detail,
      output: '',
      machineState: snapshot(),
      ...extras,
    });
    executed += 1;
  };

  for (const item of parsed.commands) {
    if (executed >= limit) break;
    command = item.kind;

    if (item.kind === 'ENCODE') {
      frame.fill(0);
      dataInput = item.data;
      [3, 5, 6, 7].forEach((position, index) => {
        frame[position - 1] = Number(item.data[index]);
      });
      frame[0] = frame[2] ^ frame[4] ^ frame[6];
      frame[1] = frame[2] ^ frame[5] ^ frame[6];
      frame[3] = frame[4] ^ frame[5] ^ frame[6];
      checks = checksFor(frame);
      syndrome = null;
      correctedIndex = null;
      flippedIndex = null;
      decoded = null;
      pushStep(
        item.span,
        `ENCODE ${item.data}: data at 3,5,6,7 and parity P1=${frame[0]}, P2=${frame[1]}, P4=${frame[3]}.`,
      );
    } else if (item.kind === 'FLIP_BIT') {
      frame[item.position - 1] ^= 1;
      flippedIndex = item.position;
      syndrome = null;
      correctedIndex = null;
      decoded = null;
      checks = checksFor(frame);
      pushStep(
        item.span,
        `Transmission noise flips bit ${item.position}. The frame is now ${frame.join('')}.`,
      );
    } else {
      correctedIndex = null;
      syndrome = null;
      checks = [];
      for (const definition of CHECK_DEFS) {
        const check = checksFor(frame).find((entry) => entry.name === definition.name) as HammingCheck;
        checks = [...checks, check];
        pushStep(
          item.span,
          `Decode check ${definition.name}: positions ${definition.positions.join('⊕')} have parity ${check.parity} (${check.ok ? 'valid' : 'mismatch'}).`,
        );
      }

      const p1 = checks.find((check) => check.name === 'P1')?.parity ?? 0;
      const p2 = checks.find((check) => check.name === 'P2')?.parity ?? 0;
      const p4 = checks.find((check) => check.name === 'P4')?.parity ?? 0;
      syndrome = p4 * 4 + p2 * 2 + p1;

      if (syndrome !== 0) {
        correctedIndex = syndrome;
        frame[syndrome - 1] ^= 1;
        checks = checksFor(frame);
        pushStep(
          item.span,
          `Syndrome P4P2P1 = ${p4}${p2}${p1} = ${syndrome}. Flip bit ${syndrome} back and recompute parity.`,
        );
      } else {
        pushStep(item.span, 'Syndrome 000. No correction needed.');
      }

      decoded = [3, 5, 6, 7].map((position) => frame[position - 1]).join('');
      pushStep(item.span, `DECODE extracts data bits ${decoded} from positions 3,5,6,7.`);
    }
  }

  if (executed >= limit && parsed.commands.length > 0) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true });
    steps[steps.length - 1] = { ...steps[steps.length - 1], error: message };
    return steps;
  }

  halted = true;
  pushStep(null, 'The Hamming frame script is complete.', { isHalted: true });
  return steps;
}
