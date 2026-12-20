import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export type SchedulerAlgorithm = 'round-robin' | 'sjf';
export type ProcessState = 'new' | 'ready' | 'running' | 'done';

export interface SchedulerProcessView {
  id: string;
  arrival: number;
  burst: number;
  remaining: number;
  completion: number | null;
  waiting: number | null;
  state: ProcessState;
}

export interface SchedulerAction {
  id: number;
  label: string;
  detail: string;
}

export interface SchedulerMachineState {
  algorithm: SchedulerAlgorithm;
  processes: SchedulerProcessView[];
  ready: string[];
  cpu: string | null;
  time: number;
  quantum: number;
  quantumLeft: number;
  gantt: Array<string | null>;
  avgWaiting: number | null;
  lastAction: SchedulerAction | null;
  halted: boolean;
}

interface Process {
  id: string;
  arrival: number;
  burst: number;
  remaining: number;
  completion: number | null;
  state: ProcessState;
  span: TokenSpan;
}

function parseProcesses(code: string): {
  processes: Process[];
  error?: string;
  span?: TokenSpan;
} {
  const processes: Process[] = [];
  let offset = 0;
  for (const raw of code.split('\n')) {
    const line = raw.split(';')[0].trim();
    const span = { from: offset, to: offset + raw.length };
    offset += raw.length + 1;
    if (!line) continue;
    const match = line.match(/^PROC\s+(\w+)\s+arrival=(\d+)\s+burst=(\d+)$/i);
    if (!match) return { processes, error: `Unknown process line "${line}".`, span };
    if (processes.some((process) => process.id === match[1])) {
      return { processes, error: `Process ${match[1]} is declared twice.`, span };
    }
    const burst = Number(match[3]);
    if (burst <= 0) return { processes, error: 'Burst time must be positive.', span };
    processes.push({
      id: match[1],
      arrival: Number(match[2]),
      burst,
      remaining: burst,
      completion: null,
      state: 'new',
      span,
    });
  }
  if (processes.length === 0) return { processes, error: 'Add at least one PROC line.' };
  return { processes };
}

function emptyState(algorithm: SchedulerAlgorithm): SchedulerMachineState {
  return {
    algorithm,
    processes: [],
    ready: [],
    cpu: null,
    time: 0,
    quantum: algorithm === 'round-robin' ? 2 : 0,
    quantumLeft: 0,
    gantt: [],
    avgWaiting: null,
    lastAction: null,
    halted: false,
  };
}

function compileScheduler(
  code: string,
  algorithm: SchedulerAlgorithm,
  maxSteps: number,
): ExecutionStep<SchedulerMachineState>[] {
  const parsed = parseProcesses(code);
  if (parsed.error) {
    return [
      {
        stepIndex: 0,
        activeSpan: parsed.span ?? null,
        narration: `I can't schedule this yet: ${parsed.error}`,
        output: '',
        machineState: emptyState(algorithm),
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  const limit = Math.max(1, maxSteps);
  const quantum = algorithm === 'round-robin' ? 2 : 0;
  const processes = parsed.processes;
  const ready: string[] = [];
  let cpu: string | null = null;
  let time = 0;
  let quantumLeft = 0;
  const gantt: Array<string | null> = [];
  let lastAction: SchedulerAction | null = null;
  let halted = false;
  let executed = 0;
  let activeSpan: TokenSpan | null = null;

  const processById = (id: string) => processes.find((process) => process.id === id) as Process;
  const waitingOf = (process: Process) =>
    process.completion === null ? null : process.completion - process.arrival - process.burst;
  const averageWaiting = () => {
    const done = processes.filter((process) => process.completion !== null);
    if (done.length === 0) return null;
    return done.reduce((sum, process) => sum + (waitingOf(process) ?? 0), 0) / done.length;
  };

  const snapshot = (): SchedulerMachineState => ({
    algorithm,
    processes: processes.map((process) => ({
      id: process.id,
      arrival: process.arrival,
      burst: process.burst,
      remaining: process.remaining,
      completion: process.completion,
      waiting: waitingOf(process),
      state: process.state,
    })),
    ready: [...ready],
    cpu,
    time,
    quantum,
    quantumLeft,
    gantt: [...gantt],
    avgWaiting: averageWaiting(),
    lastAction,
    halted,
  });

  const steps: ExecutionStep<SchedulerMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration: `${processes.length} processes loaded. ${algorithm === 'round-robin' ? 'Round-robin uses a quantum of 2 ticks.' : 'SJF picks the shortest remaining burst when the CPU is free.'}`,
      output: '',
      machineState: snapshot(),
    },
  ];

  const pushStep = (detail: string, extras: { isHalted?: boolean } = {}) => {
    lastAction = { id: executed, label: 'tick', detail };
    steps.push({
      stepIndex: steps.length,
      activeSpan,
      narration: detail,
      output: '',
      machineState: snapshot(),
      ...extras,
    });
    executed += 1;
  };

  while (processes.some((process) => process.state !== 'done') && time < 200) {
    if (executed >= limit) break;

    for (const process of processes) {
      if (process.state === 'new' && process.arrival <= time) {
        process.state = 'ready';
        ready.push(process.id);
      }
    }

    if (!cpu && ready.length > 0) {
      const nextId =
        algorithm === 'sjf'
          ? [...ready].sort((left, right) => {
              const a = processById(left);
              const b = processById(right);
              return a.remaining - b.remaining || a.arrival - b.arrival || a.id.localeCompare(b.id);
            })[0]
          : ready[0];
      ready.splice(ready.indexOf(nextId), 1);
      cpu = nextId;
      processById(nextId).state = 'running';
      quantumLeft = quantum;
    }

    if (!cpu) {
      gantt.push(null);
      time += 1;
      activeSpan = null;
      pushStep(`CPU idle at time ${time}.`);
      continue;
    }

    const running = processById(cpu);
    activeSpan = running.span;
    running.remaining -= 1;
    if (algorithm === 'round-robin') quantumLeft -= 1;
    gantt.push(cpu);
    time += 1;

    if (running.remaining === 0) {
      running.completion = time;
      running.state = 'done';
      cpu = null;
      quantumLeft = 0;
      pushStep(`${running.id} finishes at time ${time}.`);
    } else if (algorithm === 'round-robin' && quantumLeft === 0) {
      running.state = 'ready';
      ready.push(running.id);
      cpu = null;
      pushStep(`${running.id} is preempted after the quantum and returns to the ready queue.`);
    } else {
      pushStep(`${running.id} runs one tick. ${running.remaining} remaining.`);
    }
  }

  if (executed >= limit && processes.some((process) => process.state !== 'done')) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(message, { isHalted: true });
    steps[steps.length - 1] = { ...steps[steps.length - 1], error: message };
    return steps;
  }

  halted = true;
  activeSpan = null;
  pushStep(
    `All processes complete. Average waiting time is ${(averageWaiting() ?? 0).toFixed(2)}.`,
    { isHalted: true },
  );
  return steps;
}

export function compileRoundRobinTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<SchedulerMachineState>[] {
  return compileScheduler(code, 'round-robin', maxSteps);
}

export function compileSjfTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<SchedulerMachineState>[] {
  return compileScheduler(code, 'sjf', maxSteps);
}
