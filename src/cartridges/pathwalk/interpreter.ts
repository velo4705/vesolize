import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export interface PathwalkNodeView {
  id: string;
  kind: 'dir' | 'file';
  name: string;
  value?: number;
  children: PathwalkNodeView[];
}

export type PathwalkEvent = 'enter' | 'set' | 'print' | 'if' | 'skip' | 'loop' | 'exit' | 'done';

export interface PathwalkAction {
  id: number;
  label: string;
  detail: string;
}

export interface PathwalkMachineState {
  roots: PathwalkNodeView[];
  activeNode: string | null;
  openFolders: string[];
  variable: number;
  iteration: number;
  event: PathwalkEvent;
  lastAction: PathwalkAction | null;
  halted: boolean;
}

interface FolderNode {
  id: string;
  kind: 'dir' | 'file';
  name: string;
  value?: number;
  children: FolderNode[];
  span: TokenSpan;
}

class PathwalkStepLimit extends Error {}

function parseTree(code: string): {
  roots?: FolderNode[];
  error?: string;
  span?: TokenSpan;
} {
  const entries: Array<{ indent: number; node: FolderNode }> = [];
  let offset = 0;
  let id = 0;

  for (const raw of code.split('\n')) {
    const span = { from: offset, to: offset + raw.length };
    offset += raw.length + 1;
    const line = raw.trim();
    if (!line || line.startsWith(';')) continue;
    const indent = raw.match(/^\s*/)?.[0].replaceAll('\t', '    ').length ?? 0;
    const dir = line.match(/^DIR\s+(.+)$/i);
    const file = line.match(/^FILE\s+(.+)$/i);
    if (!dir && !file) return { error: `Unknown filesystem line "${line}".`, span };
    id += 1;
    if (dir) {
      entries.push({
        indent,
        node: { id: `p${id}`, kind: 'dir', name: dir[1].trim(), children: [], span },
      });
    } else {
      const text = file?.[1].trim() ?? '';
      const match = text.match(/^([^=]+)=(-?\d+)$/);
      const value = match ? Number(match[2]) : Number(text);
      if (!Number.isFinite(value)) {
        return { error: `File "${line}" needs a number like count=3.`, span };
      }
      entries.push({
        indent,
        node: {
          id: `p${id}`,
          kind: 'file',
          name: match ? match[1].trim() : text,
          value,
          children: [],
          span,
        },
      });
    }
  }

  const roots: FolderNode[] = [];
  const stack: Array<{ indent: number; node: FolderNode }> = [];
  for (const entry of entries) {
    while (stack.length > 0 && stack[stack.length - 1].indent >= entry.indent) stack.pop();
    if (stack.length === 0) {
      roots.push(entry.node);
    } else {
      stack[stack.length - 1].node.children.push(entry.node);
    }
    stack.push(entry);
  }

  return { roots };
}

function viewOf(node: FolderNode): PathwalkNodeView {
  return {
    id: node.id,
    kind: node.kind,
    name: node.name,
    value: node.value,
    children: node.children.map(viewOf),
  };
}

function emptyState(): PathwalkMachineState {
  return {
    roots: [],
    activeNode: null,
    openFolders: [],
    variable: 0,
    iteration: 0,
    event: 'enter',
    lastAction: null,
    halted: false,
  };
}

export function compilePathWalkTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<PathwalkMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const parsed = parseTree(code);

  if (parsed.error || !parsed.roots) {
    return [
      {
        stepIndex: 0,
        activeSpan: parsed.span ?? null,
        narration: `I can't open this folder tree yet: ${parsed.error ?? 'unknown filesystem error'}`,
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  const roots = parsed.roots;
  const rootViews = roots.map(viewOf);
  const openFolders: string[] = [];
  let activeNode: string | null = null;
  let variable = 0;
  let iteration = 0;
  let event: PathwalkEvent = 'enter';
  let lastAction: PathwalkAction | null = null;
  let halted = false;
  let output = '';
  let executed = 0;

  const snapshot = (): PathwalkMachineState => ({
    roots: rootViews,
    activeNode,
    openFolders: [...openFolders],
    variable,
    iteration,
    event,
    lastAction,
    halted,
  });

  const steps: ExecutionStep<PathwalkMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'The filesystem tree is loaded. Directories are executable nodes, and files are numeric data.',
      output,
      machineState: snapshot(),
    },
  ];

  const record = (node: FolderNode, nextEvent: PathwalkEvent, detail: string) => {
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
    if (executed >= limit) throw new PathwalkStepLimit();
  };

  const directFiles = (node: FolderNode) =>
    node.children.filter((child) => child.kind === 'file');

  const runFolder = (node: FolderNode) => {
    openFolders.push(node.id);
    record(node, 'enter', `Open ${node.name}/.`);
    const folders = node.children.filter((child) => child.kind === 'dir');
    const files = directFiles(node);
    const fileTotal = files.reduce((sum, file) => sum + (file.value ?? 0), 0);
    const opcode = node.name.toUpperCase();

    if (opcode === 'SETVAR') {
      variable = fileTotal;
      record(node, 'set', `Set variable to ${variable} from ${files.length} file${files.length === 1 ? '' : 's'}.`);
    } else if (opcode === 'PRINT') {
      const text =
        variable >= 32 && variable <= 126
          ? String.fromCharCode(variable)
          : String(variable);
      output += text;
      record(node, 'print', `Print ${JSON.stringify(text)} from variable ${variable}.`);
    } else if (opcode === 'IF') {
      const condition = variable > 0;
      record(node, 'if', `If variable ${variable} is ${condition ? 'positive' : 'not positive'}.`);
      if (condition) {
        for (const child of folders) runFolder(child);
      } else {
        record(node, 'skip', `Skip ${folders.length} subfolder${folders.length === 1 ? '' : 's'}.`);
      }
    } else if (opcode === 'LOOP') {
      const times = Math.max(0, Math.min(20, fileTotal || variable));
      for (let index = 0; index < times; index += 1) {
        iteration = index + 1;
        record(node, 'loop', `Loop pass ${iteration} of ${times}.`);
        for (const child of folders) runFolder(child);
      }
    } else {
      for (const child of folders) runFolder(child);
    }

    openFolders.pop();
    record(node, 'exit', `Close ${node.name}/.`);
  };

  try {
    for (const root of roots) {
      if (root.kind === 'dir') runFolder(root);
    }
    halted = true;
    event = 'done';
    lastAction = { id: executed, label: 'done', detail: 'The filesystem walk is complete.' };
    steps.push({
      stepIndex: steps.length,
      activeSpan: null,
      narration: lastAction.detail,
      output,
      machineState: snapshot(),
      isHalted: true,
    });
  } catch (error) {
    if (error instanceof PathwalkStepLimit) {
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
      const message = error instanceof Error ? error.message : 'The filesystem walk stopped.';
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
