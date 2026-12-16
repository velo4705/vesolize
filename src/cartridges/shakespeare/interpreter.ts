import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export interface CharacterView {
  name: string;
  value: number;
  onStage: boolean;
  active: boolean;
}

export interface ShakespeareAction {
  id: number;
  label: string;
  detail: string;
}

export interface ShakespeareMachineState {
  characters: CharacterView[];
  active: string | null;
  onStage: string[];
  comparison: boolean | null;
  scene: string;
  lastAction: ShakespeareAction | null;
  halted: boolean;
}

type Instruction =
  | { kind: 'enter' | 'exit'; names: string[]; span: TokenSpan }
  | { kind: 'speaker'; name: string; span: TokenSpan }
  | { kind: 'assign'; adjective: string; noun: string; span: TokenSpan }
  | { kind: 'sum'; left: string; right: string; span: TokenSpan }
  | { kind: 'out-char' | 'out-num' | 'compare'; span: TokenSpan }
  | {
      kind: 'jump-if' | 'jump';
      when?: boolean;
      targetRoman: string;
      target?: number;
      span: TokenSpan;
    }
  | { kind: 'scene'; act: string; scene: string; span: TokenSpan };

const POSITIVE_ADJECTIVES = new Set([
  'good',
  'brave',
  'sweet',
  'handsome',
  'lovely',
  'noble',
  'happy',
  'fair',
  'proud',
  'heroic',
  'gentle',
]);
const NEGATIVE_ADJECTIVES = new Set([
  'bad',
  'ugly',
  'cowardly',
  'evil',
  'sad',
  'cruel',
  'vile',
  'base',
  'horrible',
]);
const POSITIVE_NOUNS = new Set([
  'hero',
  'flower',
  'rose',
  'king',
  'queen',
  'angel',
  'cat',
  'sun',
  'friend',
]);
const NEGATIVE_NOUNS = new Set([
  'pig',
  'coward',
  'villain',
  'toad',
  'dog',
  'worm',
  'devil',
  'hell',
  'curse',
]);
const NEUTRAL_NOUNS = new Set(['nothing', 'zero', 'void']);

function splitSource(source: string): Array<{ line: string; span: TokenSpan }> {
  const lines = source.split('\n');
  const result: Array<{ line: string; span: TokenSpan }> = [];
  let offset = 0;
  for (const line of lines) {
    result.push({ line, span: { from: offset, to: offset + line.length } });
    offset += line.length + 1;
  }
  return result;
}

function parseNames(text: string): string[] {
  return text
    .split(/and|,/i)
    .map((name) => name.trim())
    .filter(Boolean);
}

function adjectiveFactor(adjective: string): number {
  const word = adjective.toLowerCase();
  if (POSITIVE_ADJECTIVES.has(word)) return 2;
  if (NEGATIVE_ADJECTIVES.has(word)) return -2;
  return 1;
}

function resolveOperand(
  text: string,
  characters: Map<string, number>,
  active: string | null,
): number {
  const clean = text.trim().toLowerCase().replace(/^a\s+|^an\s+|^the\s+/, '');
  if (clean === 'you' || clean === 'yourself') return active ? characters.get(active) ?? 0 : 0;

  for (const [name, value] of characters) {
    if (name.toLowerCase() === clean) return value;
  }
  for (const [name, value] of characters) {
    if (clean.includes(name.toLowerCase())) return value;
  }

  const words = clean.split(/\s+/);
  if (words.some((word) => POSITIVE_NOUNS.has(word))) return 1;
  if (words.some((word) => NEGATIVE_NOUNS.has(word))) return -1;
  if (words.some((word) => NEUTRAL_NOUNS.has(word))) return 0;
  return 0;
}

function parseProgram(source: string, characterNames: string[]): {
  instructions: Instruction[];
  error?: string;
  span?: TokenSpan;
} {
  const lines = splitSource(source);
  const instructions: Instruction[] = [];
  const sceneMap = new Map<string, number>();
  let currentScene = '';
  let currentAct = '';

  const declared = new Set(characterNames.map((name) => name.toLowerCase()));

  for (const { line: raw, span } of lines) {
    const line = raw.trim();
    if (!line) continue;

    if (/^Act\s+[IVXLCDM]+:/i.test(line)) {
      currentAct = line.match(/^Act\s+([IVXLCDM]+):/i)?.[1]?.toUpperCase() ?? '';
      continue;
    }

    const sceneMatch = line.match(/^Scene\s+([IVXLCDM]+):/i);
    if (sceneMatch) {
      currentScene = sceneMatch[1].toUpperCase();
      sceneMap.set(currentScene, instructions.length);
      instructions.push({
        kind: 'scene',
        act: currentAct,
        scene: currentScene,
        span,
      });
      continue;
    }

    const declaration = line.match(/^([A-Z][A-Za-z]+),\s*(.+)$/);
    if (declaration && declared.has(declaration[1].toLowerCase())) continue;

    const direction = line.match(/^\[(Enter|Exit)\s+(.+)\]$/i);
    if (direction) {
      instructions.push({
        kind: direction[1].toLowerCase() as 'enter' | 'exit',
        names: parseNames(direction[2]),
        span,
      });
      continue;
    }

    const speaker = line.match(/^([A-Z][A-Za-z]+):$/);
    if (speaker) {
      instructions.push({ kind: 'speaker', name: speaker[1], span });
      continue;
    }

    const assign = line.match(/^You are as (\w+) as (.+)\.$/i);
    if (assign) {
      instructions.push({
        kind: 'assign',
        adjective: assign[1],
        noun: assign[2],
        span,
      });
      continue;
    }

    const sum = line.match(/^You are the sum of (.+) and (.+)\.$/i);
    if (sum) {
      instructions.push({ kind: 'sum', left: sum[1], right: sum[2], span });
      continue;
    }

    if (/^Speak your mind!$/i.test(line)) {
      instructions.push({ kind: 'out-char', span });
      continue;
    }

    if (/^Open your heart!$/i.test(line)) {
      instructions.push({ kind: 'out-num', span });
      continue;
    }

    if (/^Am I better than you\?$/i.test(line)) {
      instructions.push({ kind: 'compare', span });
      continue;
    }

    const jump = line.match(
      /^(?:(If (so|not)), )?let us proceed to Scene ([IVXLCDM]+)\.$/i,
    );
    if (jump) {
      instructions.push({
        kind: jump[1] ? 'jump-if' : 'jump',
        when: jump[1] ? jump[2].toLowerCase() === 'so' : undefined,
        targetRoman: jump[3].toUpperCase(),
        span,
      });
      continue;
    }

    return { instructions, error: `I don't know this line: ${line}`, span };
  }

  for (const instruction of instructions) {
    if (instruction.kind !== 'jump' && instruction.kind !== 'jump-if') continue;
    const target = sceneMap.get(instruction.targetRoman);
    if (target === undefined) {
      return {
        instructions,
        error: `Scene ${instruction.targetRoman} is never declared.`,
        span: instruction.span,
      };
    }
    instruction.target = target;
  }

  return { instructions };
}

function emptyState(): ShakespeareMachineState {
  return {
    characters: [],
    active: null,
    onStage: [],
    comparison: null,
    scene: '',
    lastAction: null,
    halted: false,
  };
}

export function compileShakespeareTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<ShakespeareMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const lines = code.split('\n');
  const firstCodeLine = lines.findIndex(
    (line) =>
      /^Act\s+/i.test(line.trim()) ||
      /^Scene\s+/i.test(line.trim()) ||
      line.trim().startsWith('[') ||
      /^You are\b/i.test(line.trim()),
  );
  const declarationEnd = firstCodeLine === -1 ? lines.length : firstCodeLine;
  const declarations = new Map<string, number>();
  const characterList: string[] = [];

  for (let index = 0; index < declarationEnd; index += 1) {
    const match = lines[index].trim().match(/^([A-Z][A-Za-z]+),\s*(.+)$/);
    if (match && !declarations.has(match[1])) {
      declarations.set(match[1], 0);
      characterList.push(match[1]);
    }
  }

  const parsed = parseProgram(code, characterList);
  if (parsed.error) {
    return [
      {
        stepIndex: 0,
        activeSpan: parsed.span ?? null,
        narration: `I can't stage this play yet: ${parsed.error}`,
        output: '',
        machineState: {
          ...emptyState(),
          characters: characterList.map((name) => ({
            name,
            value: 0,
            onStage: false,
            active: false,
          })),
        },
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  const values = new Map<string, number>(characterList.map((name) => [name, 0]));
  const onStage: string[] = [];
  let active: string | null = null;
  let comparison: boolean | null = null;
  let scene = '';
  let pc = 0;
  let output = '';
  let lastAction: ShakespeareAction | null = null;
  let halted = false;
  let executed = 0;

  const findCharacter = (name: string): string | null => {
    const exact = characterList.find((item) => item.toLowerCase() === name.toLowerCase());
    return exact ?? null;
  };

  const snapshot = (): ShakespeareMachineState => ({
    characters: characterList.map((name) => ({
      name,
      value: values.get(name) ?? 0,
      onStage: onStage.includes(name),
      active: active === name,
    })),
    active,
    onStage: [...onStage],
    comparison,
    scene,
    lastAction,
    halted,
  });

  const steps: ExecutionStep<ShakespeareMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration: `The cast has ${characterList.length} character${characterList.length === 1 ? '' : 's'}. Everyone starts at 0 and waits in the wings.`,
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

  while (pc >= 0 && pc < parsed.instructions.length && executed < limit) {
    const instruction = parsed.instructions[pc];
    pc += 1;
    let narration = '';
    let error: string | undefined;

    try {
      if (instruction.kind === 'enter') {
        for (const rawName of instruction.names) {
          const name = findCharacter(rawName);
          if (!name) throw new Error(`Unknown character ${rawName}.`);
          if (!onStage.includes(name)) onStage.push(name);
          if (!active) active = name;
        }
        narration = `Enter ${instruction.names.join(' and ')}.`;
      } else if (instruction.kind === 'exit') {
        for (const rawName of instruction.names) {
          const name = findCharacter(rawName);
          if (!name) throw new Error(`Unknown character ${rawName}.`);
          const index = onStage.indexOf(name);
          if (index >= 0) onStage.splice(index, 1);
          if (active === name) active = onStage[onStage.length - 1] ?? null;
        }
        narration = `Exit ${instruction.names.join(' and ')}.`;
      } else if (instruction.kind === 'speaker') {
        const name = findCharacter(instruction.name);
        if (!name) throw new Error(`Unknown character ${instruction.name}.`);
        if (!onStage.includes(name)) throw new Error(`${name} is not on stage.`);
        active = name;
        narration = `${name} speaks.`;
      } else if (instruction.kind === 'assign') {
        if (!active) throw new Error('There is no active character to assign to.');
        const factor = adjectiveFactor(instruction.adjective);
        const nounValue = resolveOperand(instruction.noun, values, active);
        values.set(active, factor * nounValue);
        narration = `${active} is ${factor} times ${nounValue}, so ${active} becomes ${factor * nounValue}.`;
      } else if (instruction.kind === 'sum') {
        if (!active) throw new Error('There is no active character to assign to.');
        const left = resolveOperand(instruction.left, values, active);
        const right = resolveOperand(instruction.right, values, active);
        values.set(active, left + right);
        narration = `${active} becomes ${left} + ${right} = ${left + right}.`;
      } else if (instruction.kind === 'out-char') {
        if (!active) throw new Error('There is no active character to speak.');
        const value = values.get(active) ?? 0;
        output += String.fromCharCode(value & 255);
        narration = `${active} speaks character code ${value & 255}.`;
      } else if (instruction.kind === 'out-num') {
        if (!active) throw new Error('There is no active character to open their heart.');
        const value = values.get(active) ?? 0;
        output += `${value}\n`;
        narration = `${active} opens their heart: ${value}.`;
      } else if (instruction.kind === 'compare') {
        if (!active) throw new Error('There is no active character to compare.');
        const other = onStage.filter((name) => name !== active).at(-1);
        const mine = values.get(active) ?? 0;
        const theirs = other ? values.get(other) ?? 0 : 0;
        comparison = mine > theirs;
        narration = `${active} (${mine}) ${comparison ? 'is' : 'is not'} better than ${other ?? 'nobody'} (${theirs}).`;
      } else if (instruction.kind === 'jump-if') {
        if (comparison === instruction.when) {
          pc = instruction.target ?? pc;
          narration = `The comparison is ${comparison ? 'WIN' : 'LOSE'}, so jump to Scene ${instruction.targetRoman}.`;
        } else {
          narration = `The comparison is ${comparison ? 'WIN' : 'LOSE'}, so keep going.`;
        }
      } else if (instruction.kind === 'jump') {
        pc = instruction.target ?? pc;
        narration = `Jump to Scene ${instruction.targetRoman}.`;
      } else if (instruction.kind === 'scene') {
        scene = `${instruction.act ? `Act ${instruction.act}, ` : ''}Scene ${instruction.scene}`;
        narration = `${scene} begins.`;
      }
    } catch (caught) {
      error = caught instanceof Error ? caught.message : 'The line could not run.';
      narration = error;
    }

    lastAction = {
      id: executed,
      label: instruction.kind,
      detail: error ?? narration,
    };
    pushStep(instruction.span, narration, error ? { isHalted: true, error } : {});
    executed += 1;
    if (error) return steps;
  }

  if (executed >= limit) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true, error: message });
    return steps;
  }

  halted = true;
  pushStep(null, 'The play ends.', { isHalted: true });
  return steps;
}
