import type { LanguageCartridge } from '../../types/cartridge';
import { DeadlockStage } from './DeadlockStage';
import { compileDeadlockTrace, type DeadlockMachineState } from './interpreter';

const safe = `T1 ACQUIRE M1
T2 ACQUIRE M2
T1 ACQUIRE M2
T2 RELEASE M2
T1 RELEASE M2
T1 RELEASE M1`;

const classic = `T1 ACQUIRE M1
T2 ACQUIRE M2
T1 ACQUIRE M2
T2 ACQUIRE M1`;

const philosophers = `T1 ACQUIRE M1
T2 ACQUIRE M2
T3 ACQUIRE M3
T1 ACQUIRE M2
T2 ACQUIRE M3
T3 ACQUIRE M1`;

const unblock = `T1 ACQUIRE M1
T2 ACQUIRE M2
T1 ACQUIRE M2
T2 ACQUIRE M1
T2 RELEASE M2`;

export const deadlockCartridge: LanguageCartridge<DeadlockMachineState> = {
  id: 'deadlock',
  name: 'Mutex & Deadlock Analyzer',
  category: 'low-level',
  difficulty: 'intermediate',
  dsaConceptTag: 'Concurrency Locks & Cycle Detection',
  summary:
    'A deadlock analyzer tracks who owns each lock and who is waiting for it. If the wait-for edges form a cycle, no thread in the cycle can proceed.',
  dsaTakeaway:
    'Deadlock is a cycle in a resource allocation graph. Consistent lock ordering prevents the cycle before it forms.',
  cheatSheet: [
    {
      command: 'T1 ACQUIRE M1',
      label: 'Acquire a lock',
      description: 'Take a mutex or start waiting if another thread owns it.',
      trySnippet: classic,
    },
    {
      command: 'T1 RELEASE M1',
      label: 'Release a lock',
      description: 'Free the mutex and hand it to a waiter if there is one.',
      trySnippet: safe,
    },
    {
      command: 'held-by edge',
      label: 'Mutex to owner',
      description: 'A solid arrow from a mutex to the thread holding it.',
      trySnippet: classic,
    },
    {
      command: 'wait-for edge',
      label: 'Thread to mutex',
      description: 'A dashed arrow from a blocked thread to the mutex it wants.',
      trySnippet: classic,
    },
    {
      command: 'cycle',
      label: 'Deadlock',
      description: 'A cycle through threads and mutexes means nobody can move.',
      trySnippet: classic,
    },
    {
      command: 'lock order',
      label: 'Prevention',
      description: 'If every thread acquires locks in the same order, no cycle forms.',
      trySnippet: safe,
    },
    {
      command: 'release',
      label: 'Recovery',
      description: 'Releasing a mutex can hand it to a waiter and break the cycle.',
      trySnippet: unblock,
    },
  ],
  examples: [
    {
      id: 'safe',
      title: 'Safe Lock Ordering (No Deadlock)',
      description: 'T1 blocks briefly on M2, but T2 releases it and the graph stays acyclic.',
      code: safe,
    },
    {
      id: 'classic',
      title: 'Classic AB-BA Circular Deadlock',
      description: 'T1 holds M1 and waits for M2. T2 holds M2 and waits for M1.',
      code: classic,
    },
    {
      id: 'philosophers',
      title: '3-Thread Dining Philosophers',
      description: 'Each thread holds one mutex and waits for the next, forming a three-thread cycle.',
      code: philosophers,
    },
    {
      id: 'unblock',
      title: 'Lock Release & Unblock',
      description: 'After the deadlock forms, T2 releases M2 and breaks the cycle.',
      code: unblock,
    },
  ],
  compileTrace: compileDeadlockTrace,
  StageComponent: DeadlockStage,
};
