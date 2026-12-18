import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export type RaftRole = 'follower' | 'candidate' | 'leader';

export interface RaftNodeView {
  id: string;
  role: RaftRole;
  term: number;
  log: string[];
  commit: number;
  partitioned: boolean;
  votedFor: string | null;
}

export interface RaftMessageView {
  from: string;
  to: string;
  type: string;
  dropped: boolean;
}

export interface RaftAction {
  id: number;
  label: string;
  detail: string;
}

export interface RaftMachineState {
  nodes: RaftNodeView[];
  term: number;
  leaders: string[];
  leader: string | null;
  committed: number;
  messages: RaftMessageView[];
  lastAction: RaftAction | null;
  halted: boolean;
}

interface RaftNode {
  id: string;
  role: RaftRole;
  term: number;
  votedFor: string | null;
  log: string[];
  commit: number;
  partitioned: boolean;
}

type RaftEvent =
  | { kind: 'timeout'; node: string; span: TokenSpan }
  | { kind: 'grant'; span: TokenSpan }
  | { kind: 'append'; value: string; span: TokenSpan }
  | { kind: 'partition' | 'heal'; node: string; span: TokenSpan };

const NODE_IDS = ['N0', 'N1', 'N2', 'N3', 'N4'];

function parseScript(code: string): {
  events: RaftEvent[];
  error?: string;
  span?: TokenSpan;
} {
  const events: RaftEvent[] = [];
  let offset = 0;

  for (const raw of code.split('\n')) {
    const line = raw.split(';')[0].trim();
    const span = { from: offset, to: offset + raw.length };
    offset += raw.length + 1;
    if (!line) continue;

    const timeout = line.match(/^TIMEOUT\s+(N[0-4])$/i);
    if (timeout) {
      events.push({ kind: 'timeout', node: timeout[1].toUpperCase(), span });
      continue;
    }
    if (/^GRANT_VOTES$/i.test(line)) {
      events.push({ kind: 'grant', span });
      continue;
    }
    const append = line.match(/^CLIENT_APPEND\s+"([^"]*)"$/i);
    if (append) {
      events.push({ kind: 'append', value: append[1], span });
      continue;
    }
    const partition = line.match(/^(PARTITION|HEAL)\s+(N[0-4])$/i);
    if (partition) {
      events.push({
        kind: partition[1].toUpperCase() === 'PARTITION' ? 'partition' : 'heal',
        node: partition[2].toUpperCase(),
        span,
      });
      continue;
    }

    return { events, error: `Unknown Raft event "${line}".`, span };
  }

  return { events };
}

function emptyState(): RaftMachineState {
  return {
    nodes: NODE_IDS.map((id) => ({
      id,
      role: 'follower',
      term: 0,
      log: [],
      commit: 0,
      partitioned: false,
      votedFor: null,
    })),
    term: 0,
    leaders: [],
    leader: null,
    committed: 0,
    messages: [],
    lastAction: null,
    halted: false,
  };
}

export function compileRaftTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<RaftMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const parsed = parseScript(code);

  if (parsed.error) {
    return [
      {
        stepIndex: 0,
        activeSpan: parsed.span ?? null,
        narration: `I can't run this cluster script yet: ${parsed.error}`,
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  const nodes: RaftNode[] = NODE_IDS.map((id) => ({
    id,
    role: 'follower',
    term: 0,
    votedFor: null,
    log: [],
    commit: 0,
    partitioned: false,
  }));
  const byId = (id: string): RaftNode => nodes.find((node) => node.id === id) as RaftNode;
  const reachable = (left: RaftNode, right: RaftNode): boolean =>
    !left.partitioned && !right.partitioned;
  let messages: RaftMessageView[] = [];
  let lastAction: RaftAction | null = null;
  let halted = false;
  let output = '';
  let executed = 0;
  let pendingCandidate: string | null = null;

  const term = () => Math.max(0, ...nodes.map((node) => node.term));
  const leaders = () => nodes.filter((node) => node.role === 'leader').map((node) => node.id);
  const committed = () => Math.max(0, ...nodes.map((node) => node.commit));

  const snapshot = (): RaftMachineState => {
    const leaderList = leaders();
    const primary = nodes
      .filter((node) => node.role === 'leader')
      .sort((left, right) => right.term - left.term)[0];
    return {
      nodes: nodes.map((node) => ({
        id: node.id,
        role: node.role,
        term: node.term,
        log: [...node.log],
        commit: node.commit,
        partitioned: node.partitioned,
        votedFor: node.votedFor,
      })),
      term: term(),
      leaders: leaderList,
      leader: primary?.id ?? null,
      committed: committed(),
      messages: messages.map((message) => ({ ...message })),
      lastAction,
      halted: halted,
    };
  };

  const steps: ExecutionStep<RaftMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'Five followers start at term 0 with empty logs. Timeouts start elections, and clients append entries to the leader.',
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

  for (const event of parsed.events) {
    if (executed >= limit) break;
    messages = [];
    let narration = '';

    if (event.kind === 'timeout') {
      const node = byId(event.node);
      node.term = term() + 1;
      node.role = 'candidate';
      node.votedFor = node.id;
      pendingCandidate = node.id;
      messages = nodes
        .filter((other) => other.id !== node.id)
        .map((other) => ({
          from: node.id,
          to: other.id,
          type: 'RequestVote',
          dropped: !reachable(node, other),
        }));
      narration = `${node.id} times out, becomes a Candidate at term ${node.term}, and requests votes.`;
    } else if (event.kind === 'grant') {
      const candidate =
        (pendingCandidate ? nodes.find((node) => node.id === pendingCandidate) : null) ??
        nodes
          .filter((node) => node.role === 'candidate')
          .sort((left, right) => right.term - left.term)[0];

      if (!candidate) {
        narration = 'No Candidate is waiting for votes. Run TIMEOUT N0 first.';
      } else {
        const grants = nodes.filter(
          (node) =>
            node.id === candidate.id ||
            (reachable(candidate, node) && node.term <= candidate.term),
        );
        messages = grants
          .filter((node) => node.id !== candidate.id)
          .map((node) => ({
            from: node.id,
            to: candidate.id,
            type: 'Vote',
            dropped: false,
          }));

        if (grants.length >= 3) {
          candidate.role = 'leader';
          for (const node of nodes) {
            if (node.id === candidate.id) continue;
            if (!reachable(candidate, node)) continue;
            if (node.term <= candidate.term) {
              node.term = candidate.term;
              node.role = 'follower';
              node.votedFor = candidate.id;
            }
          }
          narration = `${candidate.id} receives ${grants.length}/5 votes and becomes Leader for term ${candidate.term}.`;
        } else {
          narration = `${candidate.id} receives only ${grants.length}/5 votes, so no leader is elected.`;
        }
        pendingCandidate = null;
      }
    } else if (event.kind === 'append') {
      const leader = nodes
        .filter((node) => node.role === 'leader')
        .sort((left, right) => right.term - left.term)[0];

      if (!leader) {
        narration = 'There is no Leader. Elect one before appending a log entry.';
      } else {
        leader.log.push(event.value);
        const entryIndex = leader.log.length;
        messages = nodes
          .filter((node) => node.id !== leader.id)
          .map((node) => ({
            from: leader.id,
            to: node.id,
            type: 'AppendEntries',
            dropped: !reachable(leader, node),
          }));

        let replicated = 0;
        for (const node of nodes) {
          if (node.id === leader.id) {
            replicated += 1;
          } else if (reachable(leader, node)) {
            node.log = [...leader.log];
            node.term = Math.max(node.term, leader.term);
            if (node.role === 'leader' && node.term < leader.term) node.role = 'follower';
            replicated += 1;
          }
        }

        if (replicated >= 3) {
          leader.commit = entryIndex;
          for (const node of nodes) {
            if (node.log.length >= entryIndex) node.commit = entryIndex;
          }
          output += `committed ${event.value}\n`;
          narration = `${leader.id} replicated ${JSON.stringify(event.value)} to ${replicated}/5 nodes. Majority reached, so it committed.`;
        } else {
          narration = `${leader.id} replicated ${JSON.stringify(event.value)} to only ${replicated}/5 nodes. It stays uncommitted.`;
        }
      }
    } else if (event.kind === 'partition') {
      const node = byId(event.node);
      node.partitioned = true;
      narration = `${node.id} is isolated from the cluster${node.role === 'leader' ? ' and becomes a stale Leader' : ''}.`;
    } else {
      const node = byId(event.node);
      node.partitioned = false;
      const primary = nodes
        .filter((item) => item.role === 'leader' && item.id !== node.id)
        .sort((left, right) => right.term - left.term)[0];
      if (primary && node.role === 'leader' && primary.term > node.term) {
        node.role = 'follower';
        node.term = primary.term;
        node.log = [...primary.log];
        node.commit = primary.commit;
        messages = [{ from: primary.id, to: node.id, type: 'AppendEntries', dropped: false }];
        narration = `${node.id} returns at a lower term and steps down to Follower of ${primary.id}.`;
      } else if (primary) {
        node.term = Math.max(node.term, primary.term);
        node.log = [...primary.log];
        node.commit = primary.commit;
        messages = [{ from: primary.id, to: node.id, type: 'AppendEntries', dropped: false }];
        narration = `${node.id} rejoins and catches up from ${primary.id}.`;
      } else {
        narration = `${node.id} rejoins the cluster.`;
      }
    }

    lastAction = { id: executed, label: event.kind, detail: narration };
    pushStep(event.span, narration);
  }

  if (executed >= limit && parsed.events.length > 0) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true, error: message });
    return steps;
  }

  halted = true;
  lastAction = { id: executed, label: 'done', detail: 'The cluster script is complete.' };
  pushStep(null, lastAction.detail, { isHalted: true });
  return steps;
}
