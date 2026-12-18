import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export type TreeLangType = 'ROOT' | 'ADD' | 'MUL' | 'VAL' | 'IF_POS' | 'OUT';

export interface TreeLangNodeView {
  id: number;
  type: TreeLangType;
  label: string;
  value?: number;
  children: TreeLangNodeView[];
}

export type TreeLangEvent = 'load' | 'enter' | 'return' | 'skip' | 'output' | 'halt';

export interface TreeLangAction {
  id: number;
  label: string;
  detail: string;
}

export interface TreeLangMachineState {
  tree: TreeLangNodeView;
  activeNode: number | null;
  callStack: number[];
  returned: Array<{ id: number; value: number }>;
  skipped: number[];
  event: TreeLangEvent;
  lastAction: TreeLangAction | null;
  halted: boolean;
}

interface TreeNode {
  id: number;
  type: TreeLangType;
  label: string;
  value?: number;
  children: TreeNode[];
  span: TokenSpan;
}

class StepLimitReached extends Error {}

function parseLine(
  text: string,
  id: number,
  span: TokenSpan,
): { node?: TreeNode; error?: string } {
  const match = text.match(/^([A-Za-z_]+)(?:\s+(.+))?$/);
  if (!match) return { error: `Can't read the node "${text}".` };
  const type = match[1].toUpperCase() as TreeLangType;
  const arg = match[2]?.trim();

  if (!['ROOT', 'ADD', 'MUL', 'VAL', 'IF_POS', 'OUT'].includes(type)) {
    return { error: `Unknown node type ${type}.` };
  }

  if (type === 'VAL') {
    if (!arg || !/^-?\d+$/.test(arg)) return { error: 'VAL needs an integer.' };
    return {
      node: {
        id,
        type,
        label: `VAL ${arg}`,
        value: Number(arg),
        children: [],
        span,
      },
    };
  }

  if (arg) return { error: `${type} does not take an argument.` };
  return { node: { id, type, label: type, children: [], span } };
}

function parseTree(code: string): {
  root?: TreeNode;
  error?: string;
  span?: TokenSpan;
} {
  const lines = code.split('\n');
  const nodes: Array<{ indent: number; node: TreeNode }> = [];
  let id = 0;
  let offset = 0;

  for (const raw of lines) {
    const span = { from: offset, to: offset + raw.length };
    offset += raw.length + 1;
    if (!raw.trim() || raw.trim().startsWith(';')) continue;
    const indent = raw.match(/^\s*/)?.[0].replaceAll('\t', '    ').length ?? 0;
    const parsed = parseLine(raw.trim(), id, span);
    if (parsed.error || !parsed.node) {
      return { error: parsed.error ?? 'Bad node.', span };
    }
    id += 1;
    nodes.push({ indent, node: parsed.node });
  }

  if (nodes.length === 0) return { error: 'The tree is empty.' };
  if (nodes[0].indent !== 0 || nodes[0].node.type !== 'ROOT') {
    return { error: 'The first line must be ROOT at indent 0.', span: nodes[0].node.span };
  }

  const stack = [nodes[0]];
  for (let index = 1; index < nodes.length; index += 1) {
    const entry = nodes[index];
    if (entry.indent === 0) {
      return { error: 'Only ROOT can sit at indent 0.', span: entry.node.span };
    }
    while (stack.length > 0 && stack[stack.length - 1].indent >= entry.indent) {
      stack.pop();
    }
    if (stack.length === 0) {
      return { error: 'This line has no parent.', span: entry.node.span };
    }
    stack[stack.length - 1].node.children.push(entry.node);
    stack.push(entry);
  }

  return { root: nodes[0].node };
}

function viewOf(node: TreeNode): TreeLangNodeView {
  return {
    id: node.id,
    type: node.type,
    label: node.label,
    value: node.value,
    children: node.children.map(viewOf),
  };
}

function outputText(value: number): string {
  return value >= 32 && value <= 126 ? String.fromCharCode(value) : String(value);
}

function emptyTree(): TreeLangNodeView {
  return { id: 0, type: 'ROOT', label: 'ROOT', children: [] };
}

export function compileTreeLangTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<TreeLangMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const parsed = parseTree(code);

  if (parsed.error || !parsed.root) {
    return [
      {
        stepIndex: 0,
        activeSpan: parsed.span ?? null,
        narration: `I can't grow this tree yet: ${parsed.error ?? 'unknown tree error'}`,
        output: '',
        machineState: {
          tree: emptyTree(),
          activeNode: null,
          callStack: [],
          returned: [],
          skipped: [],
          event: 'load',
          lastAction: null,
          halted: false,
        },
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  const root = parsed.root;
  const treeView = viewOf(root);
  const returned = new Map<number, number>();
  const skipped = new Set<number>();
  const callStack: number[] = [];
  let activeNode: number | null = null;
  let event: TreeLangEvent = 'load';
  let lastAction: TreeLangAction | null = null;
  let halted = false;
  let output = '';
  let executed = 0;

  const snapshot = (): TreeLangMachineState => ({
    tree: treeView,
    activeNode,
    callStack: [...callStack],
    returned: Array.from(returned.entries())
      .sort((left, right) => left[0] - right[0])
      .map(([id, value]) => ({ id, value })),
    skipped: Array.from(skipped).sort((left, right) => left - right),
    event,
    lastAction,
    halted,
  });

  const steps: ExecutionStep<TreeLangMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration: 'The tree is loaded. Execution walks down to the leaves, then returns values upward.',
      output,
      machineState: snapshot(),
    },
  ];

  const record = (
    node: TreeNode,
    nextEvent: TreeLangEvent,
    detail: string,
  ) => {
    event = nextEvent;
    activeNode = node.id;
    lastAction = { id: executed, label: nextEvent, detail };
    steps.push({
      stepIndex: steps.length,
      activeSpan: node.span,
      narration: detail,
      output,
      machineState: snapshot(),
    });
    executed += 1;
    if (executed >= limit) throw new StepLimitReached();
  };

  const evaluate = (node: TreeNode): number => {
    callStack.push(node.id);
    record(node, 'enter', `Enter ${node.label}.`);
    let result = 0;

    if (node.type === 'VAL') {
      result = node.value ?? 0;
    } else if (node.type === 'ADD') {
      result = node.children.reduce((sum, child) => sum + evaluate(child), 0);
    } else if (node.type === 'MUL') {
      result = node.children.reduce((product, child) => product * evaluate(child), 1);
    } else if (node.type === 'ROOT') {
      for (const child of node.children) result = evaluate(child);
    } else if (node.type === 'IF_POS') {
      const condition = node.children[0] ? evaluate(node.children[0]) : 0;
      if (condition > 0) {
        if (node.children[2]) {
          skipped.add(node.children[2].id);
          record(node, 'skip', `The condition is ${condition}, so skip the false branch.`);
        }
        result = node.children[1] ? evaluate(node.children[1]) : 0;
      } else {
        if (node.children[1]) {
          skipped.add(node.children[1].id);
          record(node, 'skip', `The condition is ${condition}, so skip the true branch.`);
        }
        result = node.children[2] ? evaluate(node.children[2]) : 0;
      }
    } else if (node.type === 'OUT') {
      for (const child of node.children) {
        const value = evaluate(child);
        const text = outputText(value);
        output += `${text}\n`;
        record(node, 'output', `OUT prints ${JSON.stringify(text)} from ${value}.`);
        result = value;
      }
    }

    callStack.pop();
    returned.set(node.id, result);
    record(node, 'return', `${node.label} returns ${result}.`);
    return result;
  };

  try {
    evaluate(root);
    halted = true;
    event = 'halt';
    lastAction = { id: executed, label: 'halt', detail: 'The root returned.' };
    steps.push({
      stepIndex: steps.length,
      activeSpan: null,
      narration: lastAction.detail,
      output,
      machineState: snapshot(),
      isHalted: true,
    });
  } catch (error) {
    if (error instanceof StepLimitReached) {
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
    } else {
      const message = error instanceof Error ? error.message : 'The tree stopped.';
      steps.push({
        stepIndex: steps.length,
        activeSpan: null,
        narration: message,
        output,
        machineState: snapshot(),
        isHalted: true,
        error: message,
      });
    }
  }

  return steps;
}
