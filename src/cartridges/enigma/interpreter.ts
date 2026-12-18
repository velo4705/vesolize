import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

const ROTORS: Record<string, { wiring: string; notch: number }> = {
  I: { wiring: 'EKMFLGDQVZNTOWYHXUSPAIBRCJ', notch: 16 },
  II: { wiring: 'AJDKSIRUXBLHWTMCQGZNPYFVOE', notch: 4 },
  III: { wiring: 'BDFHJLCPRTXVZNYEIWGAKMUSQO', notch: 21 },
};

const REFLECTOR_B = 'YRUHQSLDPXNGOKMIEBFZCWVJAT';

export interface EnigmaRotorView {
  name: string;
  position: string;
  notch: string;
  stepped: boolean;
}

export interface EnigmaPathStage {
  label: string;
  from: string;
  to: string;
  reflected: boolean;
}

export interface EnigmaAction {
  id: number;
  label: string;
  detail: string;
}

export interface EnigmaMachineState {
  rotors: EnigmaRotorView[];
  plugboard: Array<[string, string]>;
  inputChar: string | null;
  outputChar: string | null;
  path: EnigmaPathStage[];
  lastAction: EnigmaAction | null;
  halted: boolean;
}

interface EnigmaConfig {
  rotorNames: string[];
  positions: number[];
  plugboard: Map<number, number>;
  plugPairs: Array<[string, string]>;
  chars: Array<{ char: string; span: TokenSpan }>;
}

function inverse(wiring: string): number[] {
  const result = Array<number>(26).fill(0);
  for (let index = 0; index < 26; index += 1) {
    result[wiring.charCodeAt(index) - 65] = index;
  }
  return result;
}

function forward(char: number, position: number, wiring: string): number {
  const entry = (char + position) % 26;
  const mapped = wiring.charCodeAt(entry) - 65;
  return (mapped - position + 26) % 26;
}

function backward(char: number, position: number, wiring: string): number {
  const entry = (char + position) % 26;
  const mapped = inverse(wiring)[entry];
  return (mapped - position + 26) % 26;
}

function parseConfig(code: string): {
  config?: EnigmaConfig;
  error?: string;
  span?: TokenSpan;
} {
  let rotorText = 'I II III';
  let positionText = 'A A A';
  let plugText = '';
  const chars: Array<{ char: string; span: TokenSpan }> = [];
  let offset = 0;

  for (const raw of code.split('\n')) {
    const line = raw.trim();
    const span = { from: offset, to: offset + raw.length };
    offset += raw.length + 1;
    if (!line) continue;

    const rotors = line.match(/^ROTORS:\s*(.+)$/i);
    if (rotors) {
      rotorText = rotors[1].trim();
      continue;
    }
    const pos = line.match(/^POS:\s*(.+)$/i);
    if (pos) {
      positionText = pos[1].trim();
      continue;
    }
    const plug = line.match(/^PLUG:\s*(.*)$/i);
    if (plug) {
      plugText = plug[1].trim();
      continue;
    }

    const prefix = raw.match(/^\s*TEXT:\s*/i)?.[0].length ?? 0;
    for (let index = prefix; index < raw.length; index += 1) {
      if (/[A-Za-z]/.test(raw[index])) {
        chars.push({
          char: raw[index].toUpperCase(),
          span: { from: span.from + index, to: span.from + index + 1 },
        });
      }
    }
  }

  const rotorNames = rotorText.split(/\s+/).filter(Boolean);
  if (rotorNames.length !== 3 || rotorNames.some((name) => !ROTORS[name.toUpperCase()])) {
    return { error: 'ROTORS needs three of I, II, III.' };
  }

  const positionLetters = positionText.split(/\s+/).filter(Boolean);
  if (positionLetters.length !== 3 || positionLetters.some((letter) => !/^[A-Z]$/i.test(letter))) {
    return { error: 'POS needs three letters from A to Z.' };
  }

  const plugboard = new Map<number, number>();
  for (let index = 0; index < 26; index += 1) plugboard.set(index, index);
  const plugPairs: Array<[string, string]> = [];
  const used = new Set<number>();
  for (const pair of plugText.split(/\s+/).filter(Boolean)) {
    const match = pair.match(/^([A-Z])-([A-Z])$/i);
    if (!match) return { error: `Plugboard pair ${pair} looks like A-B.` };
    const left = match[1].toUpperCase().charCodeAt(0) - 65;
    const right = match[2].toUpperCase().charCodeAt(0) - 65;
    if (left === right || used.has(left) || used.has(right)) {
      return { error: `Plugboard pair ${pair} reuses a letter.` };
    }
    used.add(left);
    used.add(right);
    plugboard.set(left, right);
    plugboard.set(right, left);
    plugPairs.push([match[1].toUpperCase(), match[2].toUpperCase()]);
  }

  if (chars.length === 0) return { error: 'Add plaintext letters after the header.' };

  return {
    config: {
      rotorNames: rotorNames.map((name) => name.toUpperCase()),
      positions: positionLetters.map((letter) => letter.toUpperCase().charCodeAt(0) - 65),
      plugboard,
      plugPairs,
      chars,
    },
  };
}

function emptyState(): EnigmaMachineState {
  return {
    rotors: [
      { name: 'I', position: 'A', notch: 'Q', stepped: false },
      { name: 'II', position: 'A', notch: 'E', stepped: false },
      { name: 'III', position: 'A', notch: 'V', stepped: false },
    ],
    plugboard: [],
    inputChar: null,
    outputChar: null,
    path: [],
    lastAction: null,
    halted: false,
  };
}

export function compileEnigmaTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<EnigmaMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const parsed = parseConfig(code);

  if (parsed.error || !parsed.config) {
    return [
      {
        stepIndex: 0,
        activeSpan: parsed.span ?? null,
        narration: `I can't run this Enigma script yet: ${parsed.error ?? 'unknown error'}`,
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  const { rotorNames, positions, plugboard, plugPairs, chars } = parsed.config;
  let inputChar: string | null = null;
  let outputChar: string | null = null;
  let path: EnigmaPathStage[] = [];
  let lastAction: EnigmaAction | null = null;
  let halted = false;
  let output = '';
  let executed = 0;

  const snapshot = (stepped: boolean[] = [false, false, false]): EnigmaMachineState => ({
    rotors: rotorNames.map((name, index) => ({
      name,
      position: ALPHABET[positions[index]],
      notch: ALPHABET[ROTORS[name].notch],
      stepped: stepped[index],
    })),
    plugboard: plugPairs.map((pair) => [...pair] as [string, string]),
    inputChar,
    outputChar,
    path: path.map((stage) => ({ ...stage })),
    lastAction,
    halted,
  });

  const steps: ExecutionStep<EnigmaMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration: `Rotors ${rotorNames.join(' ')} start at ${positions.map((value) => ALPHABET[value]).join(' ')}. Each keypress steps before it encrypts.`,
      output,
      machineState: snapshot(),
    },
  ];

  const pushStep = (
    span: TokenSpan | null,
    narration: string,
    extras: { isHalted?: boolean } = {},
    stepped: boolean[] = [false, false, false],
  ) => {
    steps.push({
      stepIndex: steps.length,
      activeSpan: span,
      narration,
      output,
      machineState: snapshot(stepped),
      ...extras,
    });
    executed += 1;
  };

  for (const item of chars) {
    if (executed >= limit) break;
    const before = [...positions];
    const middleAtNotch = positions[1] === ROTORS[rotorNames[1]].notch;
    const rightAtNotch = positions[2] === ROTORS[rotorNames[2]].notch;

    if (middleAtNotch) {
      positions[0] = (positions[0] + 1) % 26;
      positions[1] = (positions[1] + 1) % 26;
    } else if (rightAtNotch) {
      positions[1] = (positions[1] + 1) % 26;
    }
    positions[2] = (positions[2] + 1) % 26;
    const stepped = positions.map((value, index) => value !== before[index]);

    inputChar = item.char;
    const stages: EnigmaPathStage[] = [];
    let value = item.char.charCodeAt(0) - 65;

    const plugged = plugboard.get(value) ?? value;
    stages.push({ label: 'PB', from: ALPHABET[value], to: ALPHABET[plugged], reflected: false });
    value = plugged;

    for (let index = 2; index >= 0; index -= 1) {
      const next = forward(value, positions[index], ROTORS[rotorNames[index]].wiring);
      stages.push({
        label: rotorNames[index],
        from: ALPHABET[value],
        to: ALPHABET[next],
        reflected: false,
      });
      value = next;
    }

    const reflected = REFLECTOR_B.charCodeAt(value) - 65;
    stages.push({
      label: 'REF',
      from: ALPHABET[value],
      to: ALPHABET[reflected],
      reflected: true,
    });
    value = reflected;

    for (let index = 0; index < 3; index += 1) {
      const next = backward(value, positions[index], ROTORS[rotorNames[index]].wiring);
      stages.push({
        label: rotorNames[index],
        from: ALPHABET[value],
        to: ALPHABET[next],
        reflected: true,
      });
      value = next;
    }

    const finalPlug = plugboard.get(value) ?? value;
    stages.push({
      label: 'PB',
      from: ALPHABET[value],
      to: ALPHABET[finalPlug],
      reflected: true,
    });
    value = finalPlug;

    path = stages;
    outputChar = ALPHABET[value];
    output += outputChar;
    lastAction = {
      id: executed,
      label: `${inputChar} to ${outputChar}`,
      detail: `Rotor windows ${positions.map((position) => ALPHABET[position]).join(' ')}. ${stepped.filter(Boolean).length} rotor${stepped.filter(Boolean).length === 1 ? '' : 's'} stepped.`,
    };
    pushStep(item.span, lastAction.detail, {}, stepped);
  }

  if (executed >= limit) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true });
    return steps;
  }

  halted = true;
  lastAction = {
    id: executed,
    label: 'done',
    detail: `Ciphertext: ${output}.`,
  };
  pushStep(null, lastAction.detail, { isHalted: true });
  return steps;
}
