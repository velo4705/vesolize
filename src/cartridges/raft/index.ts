import type { LanguageCartridge } from '../../types/cartridge';
import { RaftStage } from './RaftStage';
import { compileRaftTrace, type RaftMachineState } from './interpreter';

const election = `TIMEOUT N0
GRANT_VOTES`;

const commit = `TIMEOUT N0
GRANT_VOTES
CLIENT_APPEND "SET X=5"
CLIENT_APPEND "SET Y=9"`;

const splitBrain = `TIMEOUT N0
GRANT_VOTES
PARTITION N0
TIMEOUT N2
GRANT_VOTES
CLIENT_APPEND "NEW=1"`;

const staleLeader = `TIMEOUT N0
GRANT_VOTES
PARTITION N0
TIMEOUT N2
GRANT_VOTES
HEAL N0
CLIENT_APPEND "SYNC=1"`;

export const raftCartridge: LanguageCartridge<RaftMachineState> = {
  id: 'raft',
  name: 'Raft Consensus',
  category: 'low-level',
  difficulty: 'intermediate',
  dsaConceptTag: 'Distributed Consensus & State Replication',
  summary:
    'Raft keeps a cluster of replicas agreeing on an ordered log. A leader replicates entries, a majority commits them, and elections replace a leader that stops responding.',
  dsaTakeaway:
    'Consensus is majority voting plus replicated state. Terms order elections, and a partitioned old leader can keep thinking it is leader until it rejoins and sees a higher term.',
  cheatSheet: [
    {
      command: 'TIMEOUT N0',
      label: 'Start an election',
      description: 'A follower becomes a Candidate, bumps the term, and requests votes.',
      trySnippet: election,
      displaySnippet: 'TIMEOUT N0',
    },
    {
      command: 'GRANT_VOTES',
      label: 'Collect votes',
      description: 'A candidate with 3 of 5 votes becomes Leader.',
      trySnippet: election,
      displaySnippet: 'GRANT_VOTES',
    },
    {
      command: 'CLIENT_APPEND "SET X=5"',
      label: 'Replicate an entry',
      description: 'The leader appends to its log and sends AppendEntries.',
      trySnippet: commit,
      displaySnippet: 'CLIENT_APPEND "SET X=5"',
    },
    {
      command: 'majority',
      label: 'Commit on 3/5',
      description: 'An entry commits after a majority stores it.',
      trySnippet: commit,
      displaySnippet: 'replicated to 3 of 5',
    },
    {
      command: 'PARTITION N0',
      label: 'Isolate a node',
      description: 'A partitioned leader can no longer reach a majority.',
      trySnippet: splitBrain,
      displaySnippet: 'PARTITION N0',
    },
    {
      command: 'term',
      label: 'Ordering elections',
      description: 'Every election uses a higher term. Lower-term leaders step down.',
      trySnippet: staleLeader,
      displaySnippet: 'term 1 then term 2',
    },
    {
      command: 'HEAL N0',
      label: 'Rejoin',
      description: 'A stale leader rejoins, sees a higher term, and becomes a follower.',
      trySnippet: staleLeader,
      displaySnippet: 'HEAL N0',
    },
  ],
  examples: [
    {
      id: 'election',
      title: 'Leader Election (Term 1)',
      description: 'N0 times out, becomes Candidate, and wins 5 votes.',
      code: election,
    },
    {
      id: 'commit',
      title: 'Majority Log Commit (3/5)',
      description: 'Two client entries replicate to all five nodes and commit.',
      code: commit,
    },
    {
      id: 'split-brain',
      title: 'Split-Brain Partition & Re-Election',
      description:
        'N0 is isolated as a stale leader. N2 wins a new term and commits without it.',
      code: splitBrain,
    },
    {
      id: 'stale-leader',
      title: 'Stale Leader Step-Down',
      description: 'After healing, N0 sees a higher term, steps down, and catches up.',
      code: staleLeader,
    },
  ],
  compileTrace: compileRaftTrace,
  StageComponent: RaftStage,
};
