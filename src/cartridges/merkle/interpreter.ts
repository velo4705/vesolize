import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export interface MerkleNodeView {
  id: string;
  hash: string;
  data?: string;
  left?: MerkleNodeView;
  right?: MerkleNodeView;
}

export interface MerkleAction {
  id: number;
  label: string;
  detail: string;
}

export interface MerkleMachineState {
  leaves: Array<{ index: number; data: string; hash: string }>;
  tree: MerkleNodeView | null;
  root: string | null;
  changed: string[];
  proof: string[];
  proofValid: boolean | null;
  tamperedIndex: number | null;
  lastAction: MerkleAction | null;
  halted: boolean;
}

interface MerkleNode {
  id: string;
  hash: string;
  data?: string;
  left?: MerkleNode;
  right?: MerkleNode;
}

interface TreeBuild {
  root: MerkleNode | null;
  levels: MerkleNode[][];
}

let nextNodeId = 1;

function hashText(text: string): string {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).toUpperCase().padStart(8, '0');
}

function buildTree(data: string[]): TreeBuild {
  if (data.length === 0) return { root: null, levels: [] };
  nextNodeId = 1;
  let level: MerkleNode[] = data.map((value, index) => ({
    id: `L${index}`,
    data: value,
    hash: hashText(value),
  }));
  const levels: MerkleNode[][] = [level];
  let depth = 0;

  while (level.length > 1) {
    const next: MerkleNode[] = [];
    for (let index = 0; index < level.length; index += 2) {
      let right = level[index + 1];
      if (!right) {
        const copy = level[index];
        right = {
          id: `${copy.id}b${nextNodeId++}`,
          data: copy.data,
          hash: copy.hash,
        };
      }
      next.push({
        id: `I${depth}-${index / 2}`,
        hash: hashText(level[index].hash + right.hash),
        left: level[index],
        right,
      });
    }
    depth += 1;
    levels.push(next);
    level = next;
  }

  return { root: level[0], levels };
}

function viewOf(node: MerkleNode | null): MerkleNodeView | null {
  if (!node) return null;
  return {
    id: node.id,
    hash: node.hash,
    data: node.data,
    left: viewOf(node.left ?? null) ?? undefined,
    right: viewOf(node.right ?? null) ?? undefined,
  };
}

function collectHashes(node: MerkleNode | null, into = new Map<string, string>()): Map<string, string> {
  if (!node) return into;
  into.set(node.id, node.hash);
  collectHashes(node.left ?? null, into);
  collectHashes(node.right ?? null, into);
  return into;
}


export function compileMerkleTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<MerkleMachineState>[] {
  const limit = Math.max(1, maxSteps);
  let leafData: string[] = [];
  let build = buildTree(leafData);
  let changed: string[] = [];
  let proof: string[] = [];
  let proofValid: boolean | null = null;
  let tamperedIndex: number | null = null;
  let lastAction: MerkleAction | null = null;
  let halted = false;
  let executed = 0;

  const snapshot = (): MerkleMachineState => ({
    leaves: build.levels[0]?.map((node, index) => ({
      index,
      data: node.data ?? '',
      hash: node.hash,
    })) ?? [],
    tree: viewOf(build.root),
    root: build.root?.hash ?? null,
    changed: [...changed],
    proof: [...proof],
    proofValid,
    tamperedIndex,
    lastAction,
    halted,
  });

  const steps: ExecutionStep<MerkleMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'The Merkle tree is empty. DATA builds leaves and hashes, TAMPER changes one leaf, and PROOF collects sibling hashes.',
      output: '',
      machineState: snapshot(),
    },
  ];

  const pushStep = (
    span: TokenSpan | null,
    detail: string,
    extras: { isHalted?: boolean } = {},
  ) => {
    lastAction = { id: executed, label: 'merkle', detail };
    steps.push({
      stepIndex: steps.length,
      activeSpan: span,
      narration: detail,
      output: '',
      machineState: snapshot(),
      ...extras,
    });
    executed += 1;
  };

  let offset = 0;
  for (const raw of code.split('\n')) {
    const line = raw.split(';')[0].trim();
    const span = { from: offset, to: offset + raw.length };
    offset += raw.length + 1;
    if (!line) continue;
    if (executed >= limit) break;

    const dataMatch = line.match(/^DATA\s+(\[.*\])$/i);
    if (dataMatch) {
      try {
        const parsed: unknown = JSON.parse(dataMatch[1]);
        if (!Array.isArray(parsed) || parsed.length === 0) throw new Error('DATA needs at least one value.');
        leafData = parsed.map((value) => String(value));
      } catch (error) {
        const message = error instanceof Error ? error.message : 'DATA must be a JSON array.';
        pushStep(span, message);
        continue;
      }
      build = buildTree(leafData);
      changed = [];
      proof = [];
      proofValid = null;
      tamperedIndex = null;
      pushStep(
        span,
        `DATA loaded ${leafData.length} leaves. Merkle root is ${build.root?.hash}.`,
      );
      continue;
    }

    const tamperMatch = line.match(/^TAMPER\s+(\d+)\s+"([^"]*)"$/i);
    if (tamperMatch) {
      const index = Number(tamperMatch[1]);
      if (index < 0 || index >= leafData.length) {
        pushStep(span, `TAMPER index ${index} is outside 0 to ${leafData.length - 1}.`);
        continue;
      }
      const beforeHashes = collectHashes(build.root);
      leafData[index] = tamperMatch[2];
      build = buildTree(leafData);
      const afterHashes = collectHashes(build.root);
      changed = Array.from(afterHashes.entries())
        .filter(([id, hash]) => beforeHashes.get(id) !== hash)
        .map(([id]) => id);
      proof = [];
      proofValid = null;
      tamperedIndex = index;
      pushStep(
        span,
        `TAMPER leaf ${index} to ${JSON.stringify(tamperMatch[2])}. ${changed.length} hashes changed, including root ${build.root?.hash}.`,
      );
      continue;
    }

    const proofMatch = line.match(/^PROOF\s+(\d+)$/i);
    if (proofMatch) {
      const index = Number(proofMatch[1]);
      const leaf = build.levels[0]?.[index];
      if (!leaf) {
        pushStep(span, `PROOF index ${index} is outside the leaf list.`);
        continue;
      }
      proof = [];
      let cursor = index;
      let hash = leaf.hash;
      for (let level = 0; level < build.levels.length - 1; level += 1) {
        const sibling = build.levels[level][cursor ^ 1];
        const siblingHash = sibling ? sibling.hash : hash;
        if (sibling) proof.push(sibling.id);
        hash =
          cursor % 2 === 0
            ? hashText(hash + siblingHash)
            : hashText(siblingHash + hash);
        cursor = Math.floor(cursor / 2);
      }
      proofValid = hash === build.root?.hash;
      changed = [];
      pushStep(
        span,
        `PROOF for leaf ${index} needs ${proof.length} sibling hashes. Verification against the root is ${proofValid ? 'valid' : 'invalid'}.`,
      );
      continue;
    }

    pushStep(span, `Unknown Merkle command "${line}".`);
  }

  if (executed >= limit) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true });
    steps[steps.length - 1] = { ...steps[steps.length - 1], error: message };
    return steps;
  }

  halted = true;
  pushStep(null, 'The Merkle script is complete.', { isHalted: true });
  return steps;
}
