import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export type CompressionAlgorithm = 'huffman' | 'shannon-fano';

export interface CompressionNodeView {
  id: string;
  weight: number;
  label: string;
  char?: string;
  left?: CompressionNodeView;
  right?: CompressionNodeView;
}

export interface CompressionQueueItem {
  id: string;
  label: string;
  weight: number;
  char?: string;
}

export interface CompressionCode {
  char: string;
  bits: string;
}

export type CompressionPhase =
  | 'idle'
  | 'frequency'
  | 'heap'
  | 'merge'
  | 'sort'
  | 'split'
  | 'codes'
  | 'encode'
  | 'done';

export interface CompressionAction {
  id: number;
  label: string;
  detail: string;
}

export interface CompressionMachineState {
  algorithm: CompressionAlgorithm;
  input: string;
  frequencies: Array<{ char: string; count: number }>;
  queue: CompressionQueueItem[];
  tree: CompressionNodeView | null;
  forest: CompressionNodeView[];
  codebook: CompressionCode[];
  encoded: string;
  activeChar: { char: string; index: number } | null;
  activePath: string[];
  mergePair: [string, string] | null;
  splitGroup: string[];
  phase: CompressionPhase;
  asciiBits: number;
  compressedBits: number;
  savedPercent: number;
  lastAction: CompressionAction | null;
  halted: boolean;
}

interface BuildNode {
  id: string;
  weight: number;
  char?: string;
  left?: BuildNode;
  right?: BuildNode;
}

class CompressionStepLimit extends Error {}

export function displayCompressionChar(char: string): string {
  if (char === ' ') return '␠';
  if (char === '\n') return '↵';
  if (char === '\t') return '⇥';
  return char;
}

function nodeView(node: BuildNode): CompressionNodeView {
  return {
    id: node.id,
    weight: node.weight,
    label: node.char ? displayCompressionChar(node.char) : 'Σ',
    char: node.char,
    left: node.left ? nodeView(node.left) : undefined,
    right: node.right ? nodeView(node.right) : undefined,
  };
}

function queueItem(node: BuildNode): CompressionQueueItem {
  return {
    id: node.id,
    label: node.char ? displayCompressionChar(node.char) : 'Σ',
    weight: node.weight,
    char: node.char,
  };
}

function emptyState(algorithm: CompressionAlgorithm, input: string): CompressionMachineState {
  return {
    algorithm,
    input,
    frequencies: [],
    queue: [],
    tree: null,
    forest: [],
    codebook: [],
    encoded: '',
    activeChar: null,
    activePath: [],
    mergePair: null,
    splitGroup: [],
    phase: 'idle',
    asciiBits: input.length * 8,
    compressedBits: 0,
    savedPercent: 0,
    lastAction: null,
    halted: false,
  };
}

function compileCompression(
  code: string,
  algorithm: CompressionAlgorithm,
  maxSteps: number,
): ExecutionStep<CompressionMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const input = code;

  if (input.length === 0) {
    const message = 'Type some text to compress.';
    return [
      {
        stepIndex: 0,
        activeSpan: null,
        narration: message,
        output: '',
        machineState: emptyState(algorithm, input),
        isHalted: true,
        error: message,
      },
    ];
  }

  const chars = input.split('');
  let frequencies: Array<{ char: string; count: number }> = [];
  let queue: CompressionQueueItem[] = [];
  let tree: BuildNode | null = null;
  let forest: BuildNode[] = [];
  let codebook: CompressionCode[] = [];
  let encoded = '';
  let activeChar: { char: string; index: number } | null = null;
  let activePath: string[] = [];
  let mergePair: [string, string] | null = null;
  let splitGroup: string[] = [];
  let phase: CompressionPhase = 'idle';
  let lastAction: CompressionAction | null = null;
  let halted = false;
  let output = '';
  let executed = 0;
  let nodeCounter = 0;

  const asciiBits = input.length * 8;
  const compressedBits = () => encoded.length;
  const savedPercent = () =>
    asciiBits === 0 || encoded.length === 0
      ? 0
      : Math.max(0, (1 - encoded.length / asciiBits) * 100);

  const snapshot = (): CompressionMachineState => ({
    algorithm,
    input,
    frequencies: frequencies.map((entry) => ({ ...entry })),
    queue: queue.map((entry) => ({ ...entry })),
    tree: tree ? nodeView(tree) : null,
    forest: forest.map(nodeView),
    codebook: codebook.map((entry) => ({ ...entry })),
    encoded,
    activeChar: activeChar ? { ...activeChar } : null,
    activePath: [...activePath],
    mergePair: mergePair ? [...mergePair] : null,
    splitGroup: [...splitGroup],
    phase,
    asciiBits,
    compressedBits: compressedBits(),
    savedPercent: savedPercent(),
    lastAction,
    halted,
  });

  const steps: ExecutionStep<CompressionMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration: `${algorithm === 'huffman' ? 'Huffman' : 'Shannon-Fano'} compression starts by counting every character in ${JSON.stringify(input)}.`,
      output,
      machineState: snapshot(),
    },
  ];

  const pushStep = (
    span: TokenSpan | null,
    detail: string,
    extras: { isHalted?: boolean } = {},
  ) => {
    lastAction = { id: executed, label: phase, detail };
    steps.push({
      stepIndex: steps.length,
      activeSpan: span,
      narration: detail,
      output,
      machineState: snapshot(),
      ...extras,
    });
    executed += 1;
    if (executed >= limit) throw new CompressionStepLimit();
  };

  try {
    const counts = new Map<string, number>();
    for (let index = 0; index < chars.length; index += 1) {
      const char = chars[index];
      counts.set(char, (counts.get(char) ?? 0) + 1);
      frequencies = Array.from(counts.entries())
        .map(([item, count]) => ({ char: item, count }))
        .sort((left, right) => right.count - left.count || left.char.localeCompare(right.char));
      queue = [...frequencies]
        .sort((left, right) =>
          algorithm === 'huffman'
            ? left.count - right.count || left.char.localeCompare(right.char)
            : right.count - left.count || left.char.localeCompare(right.char),
        )
        .map((entry) => ({
          id: `f-${entry.char}`,
          label: displayCompressionChar(entry.char),
          weight: entry.count,
          char: entry.char,
        }));
      activeChar = { char, index };
      phase = 'frequency';
      pushStep(
        { from: index, to: index + 1 },
        `Read ${JSON.stringify(char)}. Its count is now ${counts.get(char)}.`,
      );
    }
    activeChar = null;

    if (algorithm === 'huffman') {
      const leaves = frequencies.map((entry) => {
        nodeCounter += 1;
        return {
          id: `n${nodeCounter}`,
          weight: entry.count,
          char: entry.char,
        } as BuildNode;
      });
      const heap = [...leaves].sort(
        (left, right) => left.weight - right.weight || (left.char ?? '').localeCompare(right.char ?? ''),
      );
      forest = [...heap];
      queue = heap.map(queueItem);
      phase = 'heap';
      pushStep(
        null,
        `Min-heap built with ${heap.length} leaves, lightest first: ${heap
          .map((node) => `${node.char}:${node.weight}`)
          .join(', ')}.`,
      );

      while (heap.length > 1) {
        const left = heap.shift() as BuildNode;
        const right = heap.shift() as BuildNode;
        nodeCounter += 1;
        const parent: BuildNode = {
          id: `n${nodeCounter}`,
          weight: left.weight + right.weight,
          left,
          right,
        };
        heap.push(parent);
        heap.sort(
          (a, b) => a.weight - b.weight || (a.char ?? '').localeCompare(b.char ?? ''),
        );
        forest = [...heap];
        queue = heap.map(queueItem);
        mergePair = [left.id, right.id];
        phase = 'merge';
        pushStep(
          null,
          `Merge ${left.char ?? left.id} (${left.weight}) and ${right.char ?? right.id} (${right.weight}) into weight ${parent.weight}.`,
        );
      }

      tree = heap[0] ?? null;
      forest = [];
      queue = tree ? [queueItem(tree)] : [];
      mergePair = null;
      phase = 'merge';
      pushStep(null, 'One root remains. The binary tree is complete.');
    } else {
      queue = frequencies
        .map((entry, index) => ({
          id: `s-${entry.char}-${index}`,
          label: displayCompressionChar(entry.char),
          weight: entry.count,
          char: entry.char,
        }))
        .sort((left, right) => right.weight - left.weight || (left.char ?? '').localeCompare(right.char ?? ''));
      phase = 'sort';
      pushStep(
        null,
        `Sort characters from heaviest to lightest: ${queue
          .map((item) => `${item.char}:${item.weight}`)
          .join(', ')}.`,
      );

      const build = (
        group: Array<{ char: string; count: number }>,
        parent: BuildNode | null,
        side: 'left' | 'right' | 'root',
        prefix: string,
        path: string[],
      ): BuildNode => {
        if (group.length === 1) {
          nodeCounter += 1;
          const leaf: BuildNode = {
            id: `n${nodeCounter}`,
            weight: group[0].count,
            char: group[0].char,
          };
          if (!parent) tree = leaf;
          else if (side === 'left') parent.left = leaf;
          else parent.right = leaf;
          return leaf;
        }

        const total = group.reduce((sum, entry) => sum + entry.count, 0);
        let running = 0;
        let best = 1;
        let bestDiff = Number.POSITIVE_INFINITY;
        for (let index = 1; index < group.length; index += 1) {
          running += group[index - 1].count;
          const diff = Math.abs(total - 2 * running);
          if (diff < bestDiff) {
            bestDiff = diff;
            best = index;
          }
        }

        nodeCounter += 1;
        const node: BuildNode = { id: `n${nodeCounter}`, weight: total };
        if (!parent) tree = node;
        else if (side === 'left') parent.left = node;
        else parent.right = node;

        splitGroup = group.map((entry) => entry.char);
        activePath = [...path, node.id];
        phase = 'split';
        pushStep(
          null,
          `Split ${group.map((entry) => `${entry.char}:${entry.count}`).join(', ')} at the most even weight point. Left gets 0, right gets 1.`,
        );

        build(group.slice(0, best), node, 'left', `${prefix}0`, [...path, node.id]);
        build(group.slice(best), node, 'right', `${prefix}1`, [...path, node.id]);
        return node;
      };

      build(frequencies, null, 'root', '', []);
      splitGroup = [];
      activePath = [];
      phase = 'split';
      pushStep(null, 'The top-down Shannon-Fano tree is complete.');
    }

    const pathByChar = new Map<string, string[]>();
    const assign = (node: BuildNode, prefix: string, path: string[]) => {
      if (!node.left && !node.right && node.char) {
        codebook = [...codebook, { char: node.char, bits: prefix || '0' }];
        pathByChar.set(node.char, [...path, node.id]);
        activePath = [...path, node.id];
        phase = 'codes';
        pushStep(
          null,
          `Assign ${displayCompressionChar(node.char)} = ${prefix || '0'}.`,
        );
        return;
      }
      if (node.left) assign(node.left, `${prefix}0`, [...path, node.id]);
      if (node.right) assign(node.right, `${prefix}1`, [...path, node.id]);
    };

    if (tree) {
      codebook = [];
      assign(tree, '', []);
    }

    const codeMap = new Map(codebook.map((entry) => [entry.char, entry.bits]));
    for (let index = 0; index < chars.length; index += 1) {
      const char = chars[index];
      const bits = codeMap.get(char) ?? '';
      encoded += bits;
      activeChar = { char, index };
      activePath = pathByChar.get(char) ?? [];
      phase = 'encode';
      pushStep(
        { from: index, to: index + 1 },
        `Encode ${JSON.stringify(char)} as ${bits}. The bitstream is now ${encoded.length} bits.`,
      );
    }
    activeChar = null;
    activePath = [];
  } catch (error) {
    if (error instanceof CompressionStepLimit) {
      const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
      steps.push({
        stepIndex: steps.length,
        activeSpan: null,
        narration: message,
        output,
        machineState: snapshot(),
        isHalted: true,
        error: message,
      });
      return steps;
    }
    const message = error instanceof Error ? error.message : 'Compression stopped.';
    steps.push({
      stepIndex: steps.length,
      activeSpan: null,
      narration: message,
      output,
      machineState: snapshot(),
      isHalted: true,
      error: message,
    });
    return steps;
  }

  halted = true;
  phase = 'done';
  output += `${encoded}\n`;
  lastAction = {
    id: executed,
    label: 'done',
    detail: `${asciiBits} bits ASCII becomes ${encoded.length} bits compressed. ${savedPercent().toFixed(1)}% saved.`,
  };
  steps.push({
    stepIndex: steps.length,
    activeSpan: null,
    narration: lastAction.detail,
    output,
    machineState: snapshot(),
    isHalted: true,
  });

  return steps;
}

export function compileHuffmanTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<CompressionMachineState>[] {
  return compileCompression(code, 'huffman', maxSteps);
}

export function compileShannonFanoTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<CompressionMachineState>[] {
  return compileCompression(code, 'shannon-fano', maxSteps);
}
