import type { LanguageCartridge, SubCartridge } from '../../types/cartridge';
import { SchedulerStage } from './SchedulerStage';
import {
  compileRoundRobinTrace,
  compileSjfTrace,
  type SchedulerMachineState,
} from './interpreter';

const threeJobs = `PROC P1 arrival=0 burst=5
PROC P2 arrival=1 burst=3
PROC P3 arrival=2 burst=2`;

const staggered = `PROC P1 arrival=0 burst=4
PROC P2 arrival=2 burst=2
PROC P3 arrival=4 burst=1
PROC P4 arrival=6 burst=3`;

const shortFirst = `PROC P1 arrival=0 burst=8
PROC P2 arrival=0 burst=2
PROC P3 arrival=0 burst=1`;

const starvation = `PROC P1 arrival=0 burst=10
PROC P2 arrival=1 burst=1
PROC P3 arrival=2 burst=1
PROC P4 arrival=3 burst=1`;

const examples = [
  {
    id: 'three-jobs',
    title: '3-Process Time Slicing',
    description: 'Three arrivals share the CPU two ticks at a time.',
    code: threeJobs,
  },
  {
    id: 'staggered',
    title: 'Staggered Arrival Burst',
    description: 'Arrivals keep joining the ready queue while a job runs.',
    code: staggered,
  },
  {
    id: 'short-first',
    title: 'Short-Job Priority Advantage',
    description: 'Compare round-robin fairness with SJF average waiting time.',
    code: shortFirst,
  },
  {
    id: 'starvation',
    title: 'Starvation vs. Fairness Demo',
    description: 'A long job can be starved by short arrivals under SJF, but round-robin shares the CPU.',
    code: starvation,
  },
];

const baseCheat = [
  {
    command: 'PROC P1 arrival=0 burst=5',
    label: 'Define a process',
    description: 'Arrival is when it becomes ready. Burst is how much CPU it needs.',
    trySnippet: threeJobs,
  },
  {
    command: 'ready queue',
    label: 'Waiting line',
    description: 'Arrived processes wait here for the CPU.',
    trySnippet: threeJobs,
  },
  {
    command: 'Gantt',
    label: 'Timeline',
    description: 'One colored block per tick of CPU time.',
    trySnippet: staggered,
  },
  {
    command: 'avg waiting',
    label: 'The metric',
    description: 'Average of completion minus arrival minus burst.',
    trySnippet: shortFirst,
  },
];

const rrSub: SubCartridge<SchedulerMachineState> = {
  id: 'round-robin',
  name: 'Round-Robin (Quantum = 2)',
  badge: 'Fair',
  summary: 'Every ready process gets at most two ticks before returning to the back of the queue.',
  dsaTakeaway:
    'Round-robin bounds response time. A small quantum feels fair but adds context switches.',
  cheatSheet: [
    ...baseCheat,
    {
      command: 'quantum = 2',
      label: 'Time slice',
      description: 'The running process is preempted when its quantum expires.',
      trySnippet: threeJobs,
    },
  ],
  examples,
};

const sjfSub: SubCartridge<SchedulerMachineState> = {
  id: 'sjf',
  name: 'Shortest Job First (SJF)',
  badge: 'Optimal wait',
  summary: 'When the CPU is free, the ready process with the smallest remaining burst runs next.',
  dsaTakeaway:
    'SJF minimizes average waiting time when bursts are known, but long jobs can starve.',
  cheatSheet: [
    ...baseCheat,
    {
      command: 'shortest remaining',
      label: 'Dispatch rule',
      description: 'No quantum. The chosen job runs to completion.',
      trySnippet: shortFirst,
    },
  ],
  examples,
  compileTrace: compileSjfTrace,
};

export const schedulerCartridge: LanguageCartridge<SchedulerMachineState> = {
  id: 'scheduler',
  name: 'OS Process Scheduler',
  category: 'low-level',
  difficulty: 'beginner',
  dsaConceptTag: 'CPU Preemption & Scheduling Queues',
  summary:
    'A process scheduler multiplexes one CPU across many runnable processes. Arrivals enter a ready queue, the dispatcher picks one, and preemption decides when it goes back.',
  dsaTakeaway:
    'Round-robin optimizes fairness and response time, while SJF optimizes average waiting time if you can predict bursts. Every scheduling policy trades one metric for another.',
  cheatSheet: baseCheat,
  examples,
  compileTrace: compileRoundRobinTrace,
  StageComponent: SchedulerStage,
  subCartridges: [rrSub, sjfSub],
};
