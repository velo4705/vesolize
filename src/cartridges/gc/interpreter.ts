import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export type GcPhase =
  | 'idle'
  | 'alloc'
  | 'link'
  | 'unlink'
  | 'drop'
  | 'mark'
  | 'sweep'
  | 'done';

export interface GcObjectView {
  id: string;
  label: string;
  marked: boolean;
  alive: boolean;
  edges: string[];
}

export interface GcRootView {
  name: string;
  objectId: string;
}

export interface GcHandleView {
  name: string;
  objectId: string;
}

export interface GcAction {
  id: number;
  label: string;
  detail: string;
}

export interface GcMachineState {
  objects: GcObjectView[];
  roots: GcRootView[];
  handles: GcHandleView[];
  phase: GcPhase;
  activeNode: string | null;
  markStack: string[];
  heapUsed: number;
  heapCapacity: number;
  lastAction: GcAction | null;
  halted: boolean;
}

interface HeapObject {
  id: string;
  label: string;
  marked: boolean;
  alive: boolean;
  edges: Set<string>;
}

type GcInstruction =
  | {
      kind: 'alloc';
      name: string;
      label: string;
      rootName?: string;
      span: TokenSpan;
    }
  | { kind: 'link' | 'unlink'; from: string; to: string; span: TokenSpan }
  | { kind: 'drop-root'; name: string; span: TokenSpan }
  | { kind: 'gc'; span: TokenSpan };

function parseProgram(code: string): {
  instructions: GcInstruction[];
  error?: string;
  span?: TokenSpan;
} {
  const instructions: GcInstruction[] = [];
  let offset = 0;

  for (const raw of code.split('\n')) {
    const line = raw.split(';')[0].trim();
    const span = { from: offset, to: offset + raw.length };
    offset += raw.length + 1;
    if (!line) continue;

    const rooted = line.match(/^ROOT\s+(\w+)\s*=\s*ALLOC\("([^"]*)"\)$/i);
    if (rooted) {
      instructions.push({
        kind: 'alloc',
        name: rooted[1],
        label: rooted[2],
        rootName: rooted[1],
        span,
      });
      continue;
    }

    const alloc = line.match(/^(\w+)\s*=\s*ALLOC\("([^"]*)"\)$/i);
    if (alloc) {
      instructions.push({
        kind: 'alloc',
        name: alloc[1],
        label: alloc[2],
        span,
      });
      continue;
    }

    const link = line.match(/^(LINK|UNLINK)\s+(\w+)\s*->\s*(\w+)$/i);
    if (link) {
      instructions.push({
        kind: link[1].toUpperCase() === 'LINK' ? 'link' : 'unlink',
        from: link[2],
        to: link[3],
        span,
      });
      continue;
    }

    const drop = line.match(/^DROP ROOT\s+(\w+)$/i);
    if (drop) {
      instructions.push({ kind: 'drop-root', name: drop[1], span });
      continue;
    }

    if (/^GC$/i.test(line)) {
      instructions.push({ kind: 'gc', span });
      continue;
    }

    return { instructions, error: `Unknown heap command "${line}".`, span };
  }

  return { instructions };
}

function emptyState(): GcMachineState {
  return {
    objects: [],
    roots: [],
    handles: [],
    phase: 'idle',
    activeNode: null,
    markStack: [],
    heapUsed: 0,
    heapCapacity: 8,
    lastAction: null,
    halted: false,
  };
}

export function compileGcTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<GcMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const parsed = parseProgram(code);

  if (parsed.error) {
    return [
      {
        stepIndex: 0,
        activeSpan: parsed.span ?? null,
        narration: `I can't run this heap program yet: ${parsed.error}`,
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  const objects = new Map<string, HeapObject>();
  const handles = new Map<string, string>();
  const roots = new Map<string, string>();
  const heapCapacity = 8;
  let counter = 0;
  let phase: GcPhase = 'idle';
  let activeNode: string | null = null;
  let markStack: string[] = [];
  let lastAction: GcAction | null = null;
  let halted = false;
  let output = '';
  let executed = 0;

  const aliveCount = () => Array.from(objects.values()).filter((object) => object.alive).length;

  const snapshot = (): GcMachineState => ({
    objects: Array.from(objects.values())
      .sort((left, right) => left.id.localeCompare(right.id))
      .map((object) => ({
        id: object.id,
        label: object.label,
        marked: object.marked,
        alive: object.alive,
        edges: Array.from(object.edges).sort(),
      })),
    roots: Array.from(roots.entries())
      .map(([name, objectId]) => ({ name, objectId }))
      .sort((left, right) => left.name.localeCompare(right.name)),
    handles: Array.from(handles.entries())
      .map(([name, objectId]) => ({ name, objectId }))
      .sort((left, right) => left.name.localeCompare(right.name)),
    phase,
    activeNode,
    markStack: [...markStack],
    heapUsed: aliveCount(),
    heapCapacity,
    lastAction,
    halted,
  });

  const steps: ExecutionStep<GcMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'The heap starts empty. Allocate objects, connect them with handles, then call GC to mark and sweep.',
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

  for (const instruction of parsed.instructions) {
    if (executed >= limit) break;
    activeNode = null;

    if (instruction.kind === 'alloc') {
      counter += 1;
      const id = `o${counter}`;
      const object: HeapObject = {
        id,
        label: instruction.label,
        marked: false,
        alive: true,
        edges: new Set(),
      };
      objects.set(id, object);
      handles.set(instruction.name, id);
      if (instruction.rootName) roots.set(instruction.rootName, id);
      phase = 'alloc';
      lastAction = {
        id: executed,
        label: `ALLOC ${id}`,
        detail: `${instruction.name} points to ${id} (${instruction.label})${instruction.rootName ? ` and ${instruction.rootName} is a root` : ''}.`,
      };
      pushStep(instruction.span, lastAction.detail);
      continue;
    }

    if (instruction.kind === 'link' || instruction.kind === 'unlink') {
      const from = handles.get(instruction.from);
      const to = handles.get(instruction.to);
      if (!from || !to) {
        const message = `I don't know the handle ${!from ? instruction.from : instruction.to}.`;
        pushStep(instruction.span, message, { isHalted: true, error: message });
        return steps;
      }
      const source = objects.get(from);
      if (!source || !source.alive) {
        const message = `${instruction.from} points at a collected object.`;
        pushStep(instruction.span, message, { isHalted: true, error: message });
        return steps;
      }
      if (instruction.kind === 'link') source.edges.add(to);
      else source.edges.delete(to);
      phase = instruction.kind;
      lastAction = {
        id: executed,
        label: `${instruction.kind.toUpperCase()} ${from} to ${to}`,
        detail: `${instruction.kind === 'link' ? 'Added' : 'Removed'} an edge from ${from} to ${to}.`,
      };
      pushStep(instruction.span, lastAction.detail);
      continue;
    }

    if (instruction.kind === 'drop-root') {
      const existed = roots.delete(instruction.name);
      phase = 'drop';
      lastAction = {
        id: executed,
        label: 'DROP ROOT',
        detail: existed
          ? `Root ${instruction.name} was removed. Its object can now be collected if nothing else reaches it.`
          : `${instruction.name} was not a root.`,
      };
      pushStep(instruction.span, lastAction.detail);
      continue;
    }

    // Mark phase.
    phase = 'mark';
    for (const object of objects.values()) object.marked = false;
    markStack = Array.from(new Set(roots.values())).sort();
    activeNode = null;
    lastAction = {
      id: executed,
      label: 'mark: clear',
      detail: `Clear every mark bit and start from ${markStack.length} root object${markStack.length === 1 ? '' : 's'}.`,
    };
    pushStep(instruction.span, lastAction.detail);

    while (markStack.length > 0 && executed < limit) {
      const id = markStack.pop() as string;
      const object = objects.get(id);
      if (!object || !object.alive || object.marked) continue;
      object.marked = true;
      activeNode = id;
      const children = Array.from(object.edges).sort();
      markStack.push(...children);
      lastAction = {
        id: executed,
        label: `mark ${id}`,
        detail: `${id} (${object.label}) is reachable. Mark it and queue ${children.length} outgoing edge${children.length === 1 ? '' : 's'}.`,
      };
      pushStep(instruction.span, lastAction.detail);
    }

    if (executed >= limit) break;

    phase = 'sweep';
    activeNode = null;
    markStack = [];
    lastAction = {
      id: executed,
      label: 'sweep: begin',
      detail: 'Every reachable object is marked. Unmarked objects are garbage.',
    };
    pushStep(instruction.span, lastAction.detail);

    let collected = 0;
    for (const object of Array.from(objects.values()).sort((left, right) =>
      left.id.localeCompare(right.id),
    )) {
      if (!object.alive || object.marked) continue;
      object.alive = false;
      object.edges.clear();
      for (const [name, id] of handles) {
        if (id === object.id) handles.delete(name);
      }
      for (const [name, id] of roots) {
        if (id === object.id) roots.delete(name);
      }
      collected += 1;
      activeNode = object.id;
      lastAction = {
        id: executed,
        label: `sweep ${object.id}`,
        detail: `${object.id} (${object.label}) is unreachable. Reclaim it.`,
      };
      pushStep(instruction.span, lastAction.detail);
      if (executed >= limit) break;
    }

    activeNode = null;
    lastAction = {
      id: executed,
      label: 'GC complete',
      detail: `${collected} object${collected === 1 ? '' : 's'} collected. ${aliveCount()} still alive.`,
    };
    output += `${lastAction.detail}\n`;
    pushStep(instruction.span, lastAction.detail);
  }

  if (executed >= limit) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true, error: message });
    return steps;
  }

  halted = true;
  phase = 'done';
  lastAction = {
    id: executed,
    label: 'done',
    detail: `${aliveCount()} live object${aliveCount() === 1 ? '' : 's'} in the heap.`,
  };
  pushStep(null, lastAction.detail, { isHalted: true });
  return steps;
}
