import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

const MAX_KEYS = 3;

export interface BTreeNodeView {
  id: string;
  leaf: boolean;
  keys: number[];
  next: string | null;
  children: BTreeNodeView[];
}

export type BTreePhase = 'idle' | 'search' | 'insert' | 'split' | 'find' | 'done';

export interface BTreeAction {
  id: number;
  label: string;
  detail: string;
}

export interface BTreeMachineState {
  root: BTreeNodeView | null;
  path: string[];
  compared: Array<{ nodeId: string; key: number }>;
  activeNode: string | null;
  recentlySplit: string[];
  phase: BTreePhase;
  found: boolean | null;
  lastAction: BTreeAction | null;
  halted: boolean;
}

interface Node {
  id: string;
  leaf: boolean;
  keys: number[];
  children: Node[];
  next: string | null;
}

type Command =
  | { kind: 'insert'; key: number; span: TokenSpan }
  | { kind: 'find'; key: number; span: TokenSpan };

let nextNodeId = 1;

function makeNode(leaf: boolean): Node {
  return {
    id: `n${nextNodeId++}`,
    leaf,
    keys: [],
    children: [],
    next: null,
  };
}

function viewNode(node: Node | null): BTreeNodeView | null {
  if (!node) return null;
  return {
    id: node.id,
    leaf: node.leaf,
    keys: [...node.keys],
    next: node.next,
    children: node.children.map((child) => viewNode(child) as BTreeNodeView),
  };
}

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

    const insert = line.match(/^INSERT\s+(-?\d+)$/i);
    if (insert) {
      commands.push({ kind: 'insert', key: Number(insert[1]), span });
      continue;
    }
    const find = line.match(/^FIND\s+(-?\d+)$/i);
    if (find) {
      commands.push({ kind: 'find', key: Number(find[1]), span });
      continue;
    }

    return { commands, error: `Unknown B+ tree command "${line}".`, span };
  }

  return { commands };
}

function emptyState(): BTreeMachineState {
  return {
    root: null,
    path: [],
    compared: [],
    activeNode: null,
    recentlySplit: [],
    phase: 'idle',
    found: null,
    lastAction: null,
    halted: false,
  };
}

function splitLeaf(node: Node): { separator: number; right: Node } {
  const right = makeNode(true);
  right.keys = node.keys.slice(2);
  node.keys = node.keys.slice(0, 2);
  right.next = node.next;
  node.next = right.id;
  return { separator: right.keys[0], right };
}

function splitInternal(node: Node): { separator: number; right: Node } {
  const middle = 2;
  const separator = node.keys[middle];
  const right = makeNode(false);
  right.keys = node.keys.slice(middle + 1);
  node.keys = node.keys.slice(0, middle);
  right.children = node.children.slice(middle + 1);
  node.children = node.children.slice(0, middle + 1);
  return { separator, right };
}

export function compileBTreeTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<BTreeMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const parsed = parseCommands(code);

  if (parsed.error) {
    return [
      {
        stepIndex: 0,
        activeSpan: parsed.span ?? null,
        narration: `I can't run this index yet: ${parsed.error}`,
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  let root: Node | null = null;
  let path: string[] = [];
  let compared: Array<{ nodeId: string; key: number }> = [];
  let activeNode: string | null = null;
  let recentlySplit: string[] = [];
  let phase: BTreePhase = 'idle';
  let found: boolean | null = null;
  let lastAction: BTreeAction | null = null;
  let halted = false;
  let executed = 0;

  const snapshot = (): BTreeMachineState => ({
    root: viewNode(root),
    path: [...path],
    compared: compared.map((entry) => ({ ...entry })),
    activeNode,
    recentlySplit: [...recentlySplit],
    phase,
    found,
    lastAction,
    halted,
  });

  const steps: ExecutionStep<BTreeMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'The B+ tree is empty. Order 4 means at most 3 keys per node. Internal nodes route, and leaves hold data.',
      output: '',
      machineState: snapshot(),
    },
  ];

  const pushStep = (span: TokenSpan | null, narration: string) => {
    lastAction = { id: executed, label: phase, detail: narration };
    steps.push({
      stepIndex: steps.length,
      activeSpan: span,
      narration,
      output: '',
      machineState: snapshot(),
    });
    executed += 1;
  };

  const search = (target: number, span: TokenSpan) => {
    path = [];
    compared = [];
    recentlySplit = [];
    let node = root;
    phase = 'search';

    while (node) {
      path.push(node.id);
      activeNode = node.id;

      if (node.leaf) {
        for (const key of node.keys) {
          compared.push({ nodeId: node.id, key });
        }
        pushStep(
          span,
          `Reach leaf ${node.id}: keys ${node.keys.join(', ') || 'empty'}.`,
        );
        return node;
      }

      let childIndex = 0;
      while (childIndex < node.keys.length) {
        const key = node.keys[childIndex];
        compared.push({ nodeId: node.id, key });
        if (target < key) break;
        childIndex += 1;
      }
      pushStep(
        span,
        `At internal ${node.id}: compare ${target} with [${node.keys.join(', ')}], follow child ${childIndex}.`,
      );
      node = node.children[childIndex];
    }

    return null;
  };

  for (const command of parsed.commands) {
    if (executed >= limit) break;
    found = null;

    if (!root) {
      path = [];
      compared = [];
      if (command.kind === 'insert') {
        root = makeNode(true);
        root.keys = [command.key];
        path = [root.id];
        activeNode = root.id;
        phase = 'insert';
        pushStep(command.span, `INSERT ${command.key}: create the first leaf ${root.id}.`);
      } else {
        phase = 'find';
        found = false;
        activeNode = null;
        pushStep(command.span, `FIND ${command.key}: the tree is empty.`);
      }
      continue;
    }

    const leaf = search(command.key, command.span);
    if (!leaf) {
      pushStep(command.span, 'The root is missing, so there is nowhere to search.');
      continue;
    }

    if (command.kind === 'find') {
      phase = 'find';
      found = leaf.keys.includes(command.key);
      activeNode = leaf.id;
      pushStep(
        command.span,
        `FIND ${command.key}: ${found ? 'found' : 'not found'} in leaf ${leaf.id} [${leaf.keys.join(', ')}].`,
      );
      continue;
    }

    if (leaf.keys.includes(command.key)) {
      phase = 'insert';
      activeNode = leaf.id;
      pushStep(command.span, `INSERT ${command.key}: already present in leaf ${leaf.id}.`);
      continue;
    }

    leaf.keys.push(command.key);
    leaf.keys.sort((left, right) => left - right);
    phase = 'insert';
    activeNode = leaf.id;
    pushStep(
      command.span,
      `INSERT ${command.key}: leaf ${leaf.id} now has [${leaf.keys.join(', ')}]${leaf.keys.length > MAX_KEYS ? ', which overflows' : ''}.`,
    );

    if (leaf.keys.length <= MAX_KEYS) continue;

    const splitEvents: Array<{ nodeId: string; separator: number; newIds: string[] }> = [];
    let promoted: { separator: number; right: Node } | null = splitLeaf(leaf);
    splitEvents.push({
      nodeId: leaf.id,
      separator: promoted.separator,
      newIds: [promoted.right.id],
    });

    let level = path.length - 2;
    while (level >= 0 && promoted) {
      const parent = path[level];
      const childId = path[level + 1];
      const parentNode = findNode(root, parent);
      if (!parentNode) break;
      const childIndex = parentNode.children.findIndex((child) => child.id === childId);
      parentNode.keys.splice(childIndex, 0, promoted.separator);
      parentNode.children.splice(childIndex + 1, 0, promoted.right);

      if (parentNode.keys.length > MAX_KEYS) {
        const internalSplit = splitInternal(parentNode);
        splitEvents.push({
          nodeId: parentNode.id,
          separator: internalSplit.separator,
          newIds: [internalSplit.right.id],
        });
        promoted = internalSplit;
      } else {
        promoted = null;
      }
      level -= 1;
    }

    let rootSplit: { oldRoot: string; separator: number; newRoot: string } | null = null;
    if (promoted) {
      const oldRoot = root.id;
      const newRoot = makeNode(false);
      newRoot.keys = [promoted.separator];
      newRoot.children = [root, promoted.right];
      root = newRoot;
      rootSplit = {
        oldRoot,
        separator: promoted.separator,
        newRoot: newRoot.id,
      };
    }

    phase = 'split';
    for (const event of splitEvents) {
      activeNode = event.nodeId;
      recentlySplit = event.newIds;
      pushStep(
        command.span,
        `Split ${event.nodeId}: promote separator ${event.separator} to the parent.`,
      );
    }

    if (rootSplit) {
      activeNode = rootSplit.newRoot;
      recentlySplit = [rootSplit.newRoot];
      pushStep(
        command.span,
        `Root split: ${rootSplit.separator} becomes the new root above ${rootSplit.oldRoot}.`,
      );
    }
  }

  if (executed >= limit) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message);
    return steps;
  }

  halted = true;
  phase = 'done';
  activeNode = null;
  recentlySplit = [];
  pushStep(null, 'The index script is complete.');
  return steps;
}

function findNode(node: Node | null, id: string): Node | null {
  if (!node) return null;
  if (node.id === id) return node;
  for (const child of node.children) {
    const found = findNode(child, id);
    if (found) return found;
  }
  return null;
}
