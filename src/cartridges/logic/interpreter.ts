import type { ExecutionStep } from '../../types/cartridge';

export type LogicGateType = 'AND' | 'OR' | 'XOR' | 'NOT' | 'DFF';

export interface LogicInput {
  name: string;
  values: number[];
}

export interface LogicGate {
  name: string;
  type: LogicGateType;
  operands: string[];
}

export interface LogicSignalView {
  name: string;
  value: number;
  kind: 'input' | 'gate';
}

export interface LogicWave {
  name: string;
  values: number[];
}

export interface LogicAction {
  id: number;
  label: string;
  detail: string;
}

export interface LogicMachineState {
  inputs: LogicInput[];
  gates: LogicGate[];
  signals: LogicSignalView[];
  cycle: number;
  totalCycles: number;
  activeGate: string | null;
  waveform: LogicWave[];
  lastAction: LogicAction | null;
  halted: boolean;
}

interface ParsedLogic {
  inputs: LogicInput[];
  gates: LogicGate[];
  cycles: number;
  error?: string;
}

function parseInputLine(rest: string, inputs: LogicInput[]): string | null {
  const tokens = rest.split(/[,\s]+/).filter(Boolean);
  let index = 0;

  while (index < tokens.length) {
    const name = tokens[index];
    if (!/^[A-Za-z_]\w*$/.test(name)) return `Bad input name "${name}".`;
    if (tokens[index + 1] !== '=') return `Expected = after input ${name}.`;
    index += 2;
    const values: number[] = [];
    while (index < tokens.length && (tokens[index] === '0' || tokens[index] === '1')) {
      values.push(Number(tokens[index]));
      index += 1;
    }
    if (values.length === 0) return `Input ${name} needs at least one 0 or 1.`;
    if (inputs.some((input) => input.name === name)) return `Input ${name} is declared twice.`;
    inputs.push({ name, values });
  }

  return null;
}

function parseLogic(code: string): ParsedLogic {
  const inputs: LogicInput[] = [];
  const gates: LogicGate[] = [];
  let cycles = 0;

  for (const raw of code.split('\n')) {
    const line = raw.split(';')[0].trim();
    if (!line) continue;

    if (/^INPUT\b/i.test(line)) {
      const error = parseInputLine(line.replace(/^INPUT\b/i, '').trim(), inputs);
      if (error) return { inputs, gates, cycles, error };
      continue;
    }

    const clock = line.match(/^CLOCK\s+(\d+)$/i);
    if (clock) {
      cycles = Number(clock[1]);
      continue;
    }

    const binary = line.match(/^(\w+)\s*=\s*(\w+)\s+(AND|OR|XOR)\s+(\w+)$/i);
    if (binary) {
      const name = binary[1];
      if (inputs.some((input) => input.name === name) || gates.some((gate) => gate.name === name)) {
        return { inputs, gates, cycles, error: `Signal ${name} is declared twice.` };
      }
      gates.push({
        name,
        type: binary[3].toUpperCase() as LogicGateType,
        operands: [binary[2], binary[4]],
      });
      continue;
    }

    const unary = line.match(/^(\w+)\s*=\s*(NOT)\s+(\w+)$/i);
    if (unary) {
      const name = unary[1];
      if (inputs.some((input) => input.name === name) || gates.some((gate) => gate.name === name)) {
        return { inputs, gates, cycles, error: `Signal ${name} is declared twice.` };
      }
      gates.push({ name, type: 'NOT', operands: [unary[3]] });
      continue;
    }

    const dff = line.match(/^(\w+)\s*=\s*DFF\s*\(\s*(\w+)\s*\)$/i);
    if (dff) {
      const name = dff[1];
      if (inputs.some((input) => input.name === name) || gates.some((gate) => gate.name === name)) {
        return { inputs, gates, cycles, error: `Signal ${name} is declared twice.` };
      }
      gates.push({ name, type: 'DFF', operands: [dff[2]] });
      continue;
    }

    return { inputs, gates, cycles, error: `Unknown netlist line "${line}".` };
  }

  const names = new Set([...inputs.map((input) => input.name), ...gates.map((gate) => gate.name)]);
  for (const gate of gates) {
    for (const operand of gate.operands) {
      if (!names.has(operand)) {
        return { inputs, gates, cycles, error: `Gate ${gate.name} uses undefined signal ${operand}.` };
      }
    }
  }

  const maxValues = Math.max(0, ...inputs.map((input) => input.values.length));
  const totalCycles = Math.max(1, Math.min(64, cycles || maxValues || 1));

  return { inputs, gates, cycles: totalCycles };
}

function emptyState(): LogicMachineState {
  return {
    inputs: [],
    gates: [],
    signals: [],
    cycle: 0,
    totalCycles: 0,
    activeGate: null,
    waveform: [],
    lastAction: null,
    halted: false,
  };
}

export function compileLogicTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<LogicMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const parsed = parseLogic(code);

  if (parsed.error) {
    return [
      {
        stepIndex: 0,
        activeSpan: null,
        narration: `I can't wire this circuit yet: ${parsed.error}`,
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  const inputs = parsed.inputs;
  const gates = parsed.gates;
  const totalCycles = parsed.cycles;
  const signalNames = [...inputs.map((input) => input.name), ...gates.map((gate) => gate.name)];

  const current = new Map<string, number>(signalNames.map((name) => [name, 0]));
  const dffState = new Map<string, number>(
    gates.filter((gate) => gate.type === 'DFF').map((gate) => [gate.name, 0]),
  );
  const waveformMap = new Map<string, number[]>(signalNames.map((name) => [name, []]));

  let cycle = 0;
  let activeGate: string | null = null;
  let lastAction: LogicAction | null = null;
  let halted = false;
  let output = '';
  let executed = 0;

  const signals = (): LogicSignalView[] =>
    signalNames.map((name) => ({
      name,
      value: current.get(name) ?? 0,
      kind: inputs.some((input) => input.name === name) ? 'input' : 'gate',
    }));

  const waveform = (): LogicWave[] =>
    signalNames.map((name) => ({ name, values: [...(waveformMap.get(name) ?? [])] }));

  const snapshot = (): LogicMachineState => ({
    inputs: inputs.map((input) => ({ ...input, values: [...input.values] })),
    gates: gates.map((gate) => ({ ...gate, operands: [...gate.operands] })),
    signals: signals(),
    cycle,
    totalCycles,
    activeGate,
    waveform: waveform(),
    lastAction,
    halted,
  });

  const steps: ExecutionStep<LogicMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'The netlist is loaded. Each clock cycle evaluates the gates in order, then records the wires in the waveform.',
      output,
      machineState: snapshot(),
    },
  ];

  const pushStep = (
    narration: string,
    extras: { isHalted?: boolean; error?: string } = {},
  ) => {
    steps.push({
      stepIndex: steps.length,
      activeSpan: null,
      narration,
      output,
      machineState: snapshot(),
      ...extras,
    });
  };

  for (let cycleIndex = 0; cycleIndex < totalCycles; cycleIndex += 1) {
    if (executed >= limit) break;
    cycle = cycleIndex + 1;

    for (const input of inputs) {
      const value = input.values[Math.min(cycleIndex, input.values.length - 1)] ?? 0;
      current.set(input.name, value);
    }

    for (const gate of gates) {
      if (gate.type === 'DFF') current.set(gate.name, dffState.get(gate.name) ?? 0);
    }

    const nextDff = new Map<string, number>();

    for (const gate of gates) {
      if (executed >= limit) break;
      activeGate = gate.name;
      const values = gate.operands.map((operand) => current.get(operand) ?? 0);
      let value = 0;

      if (gate.type === 'AND') value = values.every((item) => item === 1) ? 1 : 0;
      if (gate.type === 'OR') value = values.some((item) => item === 1) ? 1 : 0;
      if (gate.type === 'XOR') value = values.reduce((acc, item) => acc ^ item, 0);
      if (gate.type === 'NOT') value = values[0] === 1 ? 0 : 1;
      if (gate.type === 'DFF') {
        value = current.get(gate.name) ?? 0;
        nextDff.set(gate.name, values[0] ?? 0);
      } else {
        current.set(gate.name, value);
      }

      const detail = `${gate.name} = ${gate.type}(${gate.operands.join(', ')}) = ${value}.`;
      lastAction = {
        id: executed,
        label: `${gate.name} ${gate.type}`,
        detail,
      };
      pushStep(detail);
      executed += 1;
    }

    for (const [name, value] of nextDff) dffState.set(name, value);

    for (const name of signalNames) {
      waveformMap.get(name)?.push(current.get(name) ?? 0);
    }

    const isLast = cycleIndex === totalCycles - 1;
    if (isLast) {
      halted = true;
      output += signalNames.map((name) => `${name} = ${current.get(name) ?? 0}`).join('\n');
      output += '\n';
    }

    activeGate = null;
    lastAction = {
      id: executed,
      label: `clock ${cycle}`,
      detail: `Cycle ${cycle} settled. ${signalNames.map((name) => `${name}=${current.get(name) ?? 0}`).join(', ')}.`,
    };
    pushStep(lastAction.detail, isLast ? { isHalted: true } : {});
    executed += 1;
  }

  if (!halted && executed >= limit) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(message, { isHalted: true, error: message });
  }

  return steps;
}
