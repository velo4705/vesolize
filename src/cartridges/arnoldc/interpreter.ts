import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export type ArnoldValue =
  | { kind: 'number'; value: number }
  | { kind: 'variable'; name: string }
  | { kind: 'string'; value: string };

export interface ArnoldAction {
  id: number;
  label: string;
  detail: string;
}

export interface ArnoldMachineState {
  variables: Array<{ name: string; value: number }>;
  accumulator: number;
  chopperVar: string | null;
  pc: number;
  lastAction: ArnoldAction | null;
  halted: boolean;
}

type ArnoldInstruction =
  | { kind: 'showtime'; span: TokenSpan }
  | { kind: 'declare'; name: string; span: TokenSpan }
  | { kind: 'init'; name: string; value: ArnoldValue; span: TokenSpan }
  | { kind: 'chopper'; name: string; span: TokenSpan }
  | { kind: 'invitation'; value: ArnoldValue; span: TokenSpan }
  | { kind: 'acc'; op: 'up' | 'down' | 'mul'; value: ArnoldValue; span: TokenSpan }
  | { kind: 'enough'; span: TokenSpan }
  | { kind: 'if'; name: string; falseTarget: number; span: TokenSpan }
  | { kind: 'else-jump'; target: number; span: TokenSpan }
  | { kind: 'while'; name: string; exitTarget: number; span: TokenSpan }
  | { kind: 'chill'; startIndex: number; span: TokenSpan }
  | { kind: 'print'; value: ArnoldValue; span: TokenSpan }
  | { kind: 'terminate'; span: TokenSpan };

function parseValue(text: string): ArnoldValue {
  const trimmed = text.trim();
  if (/^-?\d+$/.test(trimmed)) return { kind: 'number', value: Number(trimmed) };
  if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
    return { kind: 'string', value: trimmed.slice(1, -1) };
  }
  return { kind: 'variable', name: trimmed };
}

function parseProgram(code: string): {
  instructions: ArnoldInstruction[];
  error?: string;
  span?: TokenSpan;
} {
  const instructions: ArnoldInstruction[] = [];
  const control: Array<
    | { kind: 'if'; index: number; elseJump?: number }
    | { kind: 'while'; index: number }
  > = [];
  let lastDeclared: string | null = null;
  let offset = 0;

  for (const raw of code.split('\n')) {
    const line = raw.trim();
    const span = { from: offset, to: offset + raw.length };
    offset += raw.length + 1;
    if (!line) continue;

    let match: RegExpMatchArray | null;

    if (/^IT'S SHOWTIME$/i.test(line)) {
      instructions.push({ kind: 'showtime', span });
      continue;
    }

    if ((match = line.match(/^HEY CHRISTMAS TREE\s+(\w+)$/i))) {
      lastDeclared = match[1];
      instructions.push({ kind: 'declare', name: match[1], span });
      continue;
    }

    if ((match = line.match(/^YOU SET US UP\s+(.+)$/i))) {
      if (!lastDeclared) return { instructions, error: 'YOU SET US UP needs a preceding declaration.', span };
      instructions.push({
        kind: 'init',
        name: lastDeclared,
        value: parseValue(match[1]),
        span,
      });
      continue;
    }

    if ((match = line.match(/^GET TO THE CHOPPER\s+(\w+)$/i))) {
      instructions.push({ kind: 'chopper', name: match[1], span });
      continue;
    }

    if ((match = line.match(/^HERE IS MY INVITATION\s+(.+)$/i))) {
      instructions.push({ kind: 'invitation', value: parseValue(match[1]), span });
      continue;
    }

    if ((match = line.match(/^GET UP\s+(.+)$/i))) {
      instructions.push({ kind: 'acc', op: 'up', value: parseValue(match[1]), span });
      continue;
    }

    if ((match = line.match(/^GET DOWN\s+(.+)$/i))) {
      instructions.push({ kind: 'acc', op: 'down', value: parseValue(match[1]), span });
      continue;
    }

    if ((match = line.match(/^YOU'RE FIRED\s+(.+)$/i))) {
      instructions.push({ kind: 'acc', op: 'mul', value: parseValue(match[1]), span });
      continue;
    }

    if (/^ENOUGH TALK$/i.test(line)) {
      instructions.push({ kind: 'enough', span });
      continue;
    }

    if ((match = line.match(/^BECAUSE I'M GOING TO SAY PLEASE\s+(\w+)$/i))) {
      const index = instructions.length;
      instructions.push({ kind: 'if', name: match[1], falseTarget: -1, span });
      control.push({ kind: 'if', index });
      continue;
    }

    if (/^BULLSHIT$/i.test(line)) {
      const top = control[control.length - 1];
      if (!top || top.kind !== 'if' || top.elseJump !== undefined) {
        return { instructions, error: 'BULLSHIT needs an open if without an else.', span };
      }
      const jumpIndex = instructions.length;
      instructions.push({ kind: 'else-jump', target: -1, span });
      top.elseJump = jumpIndex;
      (instructions[top.index] as Extract<ArnoldInstruction, { kind: 'if' }>).falseTarget =
        instructions.length;
      continue;
    }

    if (/^YOU HAVE NO RESPECT FOR LOGIC$/i.test(line)) {
      const top = control.pop();
      if (!top || top.kind !== 'if') {
        return { instructions, error: 'YOU HAVE NO RESPECT FOR LOGIC has no matching if.', span };
      }
      if (top.elseJump === undefined) {
        (instructions[top.index] as Extract<ArnoldInstruction, { kind: 'if' }>).falseTarget =
          instructions.length;
      } else {
        (instructions[top.elseJump] as Extract<ArnoldInstruction, { kind: 'else-jump' }>).target =
          instructions.length;
      }
      continue;
    }

    if ((match = line.match(/^STICK AROUND\s+(\w+)$/i))) {
      const index = instructions.length;
      instructions.push({ kind: 'while', name: match[1], exitTarget: -1, span });
      control.push({ kind: 'while', index });
      continue;
    }

    if (/^CHILL$/i.test(line)) {
      const top = control.pop();
      if (!top || top.kind !== 'while') {
        return { instructions, error: 'CHILL has no matching STICK AROUND.', span };
      }
      instructions.push({ kind: 'chill', startIndex: top.index, span });
      (instructions[top.index] as Extract<ArnoldInstruction, { kind: 'while' }>).exitTarget =
        instructions.length;
      continue;
    }

    if ((match = line.match(/^TALK TO THE HAND\s+(.+)$/i))) {
      instructions.push({ kind: 'print', value: parseValue(match[1]), span });
      continue;
    }

    if (/^YOU HAVE BEEN TERMINATED$/i.test(line)) {
      instructions.push({ kind: 'terminate', span });
      continue;
    }

    return { instructions, error: `Unknown ArnoldC line "${line}".`, span };
  }

  if (control.length > 0) {
    const top = control[control.length - 1];
    return { instructions, error: 'A block is still open at the end.', span: instructions[top.index].span };
  }

  return { instructions };
}

function emptyState(): ArnoldMachineState {
  return {
    variables: [],
    accumulator: 0,
    chopperVar: null,
    pc: 0,
    lastAction: null,
    halted: false,
  };
}

export function compileArnoldcTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<ArnoldMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const parsed = parseProgram(code);

  if (parsed.error) {
    return [
      {
        stepIndex: 0,
        activeSpan: parsed.span ?? null,
        narration: `I can't run this yet: ${parsed.error}`,
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  const variables = new Map<string, number>();
  let accumulator = 0;
  let chopperVar: string | null = null;
  let pc = 0;
  let lastAction: ArnoldAction | null = null;
  let halted = false;
  let output = '';
  let executed = 0;

  const snapshot = (): ArnoldMachineState => ({
    variables: Array.from(variables.entries()).map(([name, value]) => ({ name, value })),
    accumulator,
    chopperVar,
    pc,
    lastAction,
    halted,
  });

  const steps: ExecutionStep<ArnoldMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration: 'ArnoldC starts with no variables. The chopper accumulator stages each assignment.',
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
    executed += 1;
  };

  while (pc < parsed.instructions.length && executed < limit) {
    const instruction = parsed.instructions[pc];
    pc += 1;
    let narration = '';
    let error: string | undefined;

    const resolve = (value: ArnoldValue): number => {
      if (value.kind === 'number') return value.value;
      if (value.kind === 'string') return 0;
      if (!variables.has(value.name)) throw new Error(`Variable ${value.name} is not declared.`);
      return variables.get(value.name) ?? 0;
    };

    try {
      if (instruction.kind === 'showtime') {
        narration = 'IT’S SHOWTIME. Begin the program.';
      } else if (instruction.kind === 'declare') {
        variables.set(instruction.name, 0);
        narration = `Declare ${instruction.name} as 0.`;
      } else if (instruction.kind === 'init') {
        const value = resolve(instruction.value);
        if (!variables.has(instruction.name)) throw new Error(`Variable ${instruction.name} is not declared.`);
        variables.set(instruction.name, value);
        narration = `${instruction.name} is set up as ${value}.`;
      } else if (instruction.kind === 'chopper') {
        chopperVar = instruction.name;
        accumulator = 0;
        narration = `The chopper stages a new value for ${chopperVar}.`;
      } else if (instruction.kind === 'invitation') {
        accumulator = resolve(instruction.value);
        narration = `Invitation sets the accumulator to ${accumulator}.`;
      } else if (instruction.kind === 'acc') {
        const value = resolve(instruction.value);
        if (instruction.op === 'up') accumulator += value;
        if (instruction.op === 'down') accumulator -= value;
        if (instruction.op === 'mul') accumulator *= value;
        narration = `Accumulator is now ${accumulator}.`;
      } else if (instruction.kind === 'enough') {
        if (!chopperVar) throw new Error('ENOUGH TALK has no chopper target.');
        variables.set(chopperVar, accumulator);
        narration = `${chopperVar} becomes ${accumulator}.`;
        chopperVar = null;
      } else if (instruction.kind === 'if') {
        const value = variables.get(instruction.name) ?? 0;
        if (value === 0) pc = instruction.falseTarget;
        narration = `${instruction.name} is ${value}, so ${value === 0 ? 'skip' : 'enter'} the block.`;
      } else if (instruction.kind === 'else-jump') {
        pc = instruction.target;
        narration = 'The true branch finished, so jump past the else branch.';
      } else if (instruction.kind === 'while') {
        const value = variables.get(instruction.name) ?? 0;
        if (value === 0) pc = instruction.exitTarget;
        narration = `${instruction.name} is ${value}, so ${value === 0 ? 'leave' : 'enter'} the loop.`;
      } else if (instruction.kind === 'chill') {
        pc = instruction.startIndex;
        narration = 'CHILL. Jump back to the loop condition.';
      } else if (instruction.kind === 'print') {
        if (instruction.value.kind === 'string') {
          output += `${instruction.value.value}\n`;
          narration = `TALK TO THE HAND prints ${JSON.stringify(instruction.value.value)}.`;
        } else {
          const value = resolve(instruction.value);
          output += `${value}\n`;
          narration = `TALK TO THE HAND prints ${value}.`;
        }
      } else {
        halted = true;
        narration = 'YOU HAVE BEEN TERMINATED. Halt.';
      }
    } catch (caught) {
      error = caught instanceof Error ? caught.message : 'ArnoldC stopped.';
      narration = error;
    }

    lastAction = { id: executed, label: instruction.kind, detail: error ?? narration };
    pushStep(instruction.span, narration, error ? { isHalted: true, error } : halted ? { isHalted: true } : {});
    if (error || halted) return steps;
  }

  if (executed >= limit) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true, error: message });
    return steps;
  }

  pushStep(null, 'The program ran off the end of its lines.', { isHalted: true });
  return steps;
}
