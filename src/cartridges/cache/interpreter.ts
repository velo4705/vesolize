import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export interface CacheLineView {
  valid: boolean;
  tag: number;
  block: number;
  age: number;
  dirty: boolean;
}

export interface CacheSetView {
  index: number;
  lines: CacheLineView[];
}

export interface CacheEviction {
  set: number;
  way: number;
  tag: number;
  block: number;
  dirty: boolean;
}

export interface CacheAction {
  id: number;
  label: string;
  detail: string;
}

export interface CacheMachineState {
  sets: CacheSetView[];
  setCount: number;
  ways: number;
  blockSize: number;
  offsetBits: number;
  indexBits: number;
  tagBits: number;
  address: number | null;
  tag: number | null;
  setIndex: number | null;
  offset: number | null;
  hit: boolean | null;
  evicted: CacheEviction | null;
  hits: number;
  misses: number;
  accesses: number;
  hitRate: number;
  activeSet: number | null;
  activeWay: number | null;
  lastAction: CacheAction | null;
  halted: boolean;
}

interface CacheCommand {
  kind: 'read' | 'write';
  address: number;
  span: TokenSpan;
}

interface ParsedCache {
  setCount: number;
  ways: number;
  blockSize: number;
  commands: CacheCommand[];
  error?: string;
  span?: TokenSpan;
}

function isPowerOfTwo(value: number): boolean {
  return value > 0 && (value & (value - 1)) === 0;
}

function parseAddress(text: string): number | null {
  if (/^0x[0-9a-f]+$/i.test(text)) return Number.parseInt(text.slice(2), 16);
  if (/^\d+$/.test(text)) return Number(text);
  return null;
}

function parseCache(code: string): ParsedCache {
  let setCount = 4;
  let ways = 2;
  let blockSize = 4;
  const commands: CacheCommand[] = [];
  let offset = 0;

  for (const raw of code.split('\n')) {
    const line = raw.split(';')[0].trim();
    const span = { from: offset, to: offset + raw.length };
    offset += raw.length + 1;
    if (!line) continue;

    const config = line.match(/^CACHE\s+(\d+)\s+(\d+)\s+(\d+)$/i);
    if (config) {
      setCount = Number(config[1]);
      ways = Number(config[2]);
      blockSize = Number(config[3]);
      if (
        !isPowerOfTwo(setCount) ||
        !isPowerOfTwo(blockSize) ||
        ways < 1 ||
        ways > 8 ||
        setCount > 16 ||
        blockSize > 64
      ) {
        return {
          setCount,
          ways,
          blockSize,
          commands,
          error:
            'Cache geometry needs power-of-two sets and block size, 1 to 8 ways, up to 16 sets and 64-byte blocks.',
          span,
        };
      }
      continue;
    }

    const access = line.match(/^(READ|WRITE)\s+(\S+)$/i);
    if (access) {
      const address = parseAddress(access[2]);
      if (address === null || address < 0 || address > 255) {
        return {
          setCount,
          ways,
          blockSize,
          commands,
          error: `Address ${access[2]} must be a number from 0 to 255.`,
          span,
        };
      }
      commands.push({
        kind: access[1].toLowerCase() as 'read' | 'write',
        address,
        span,
      });
      continue;
    }

    return {
      setCount,
      ways,
      blockSize,
      commands,
      error: `Unknown cache command "${line}".`,
      span,
    };
  }

  const offsetBits = Math.log2(blockSize);
  const indexBits = Math.log2(setCount);
  if (offsetBits + indexBits > 8) {
    return {
      setCount,
      ways,
      blockSize,
      commands,
      error: 'Block size and set count use more than the 8 address bits.',
      span: { from: 0, to: code.length },
    };
  }

  return { setCount, ways, blockSize, commands };
}

function emptyState(setCount = 4, ways = 2, blockSize = 4): CacheMachineState {
  const offsetBits = Math.log2(blockSize);
  const indexBits = Math.log2(setCount);
  return {
    sets: Array.from({ length: setCount }, (_, index) => ({
      index,
      lines: Array.from({ length: ways }, () => ({
        valid: false,
        tag: 0,
        block: 0,
        age: 0,
        dirty: false,
      })),
    })),
    setCount,
    ways,
    blockSize,
    offsetBits,
    indexBits,
    tagBits: 8 - offsetBits - indexBits,
    address: null,
    tag: null,
    setIndex: null,
    offset: null,
    hit: null,
    evicted: null,
    hits: 0,
    misses: 0,
    accesses: 0,
    hitRate: 0,
    activeSet: null,
    activeWay: null,
    lastAction: null,
    halted: false,
  };
}

export function compileCacheTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<CacheMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const parsed = parseCache(code);

  if (parsed.error) {
    return [
      {
        stepIndex: 0,
        activeSpan: parsed.span ?? null,
        narration: `I can't run this cache trace yet: ${parsed.error}`,
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  const { setCount, ways, blockSize, commands } = parsed;
  const offsetBits = Math.log2(blockSize);
  const indexBits = Math.log2(setCount);
  const tagBits = 8 - offsetBits - indexBits;
  const sets = Array.from({ length: setCount }, (_, index) => ({
    index,
    lines: Array.from({ length: ways }, () => ({
      valid: false,
      tag: 0,
      block: 0,
      age: 0,
      dirty: false,
    })),
  }));

  let address: number | null = null;
  let tag: number | null = null;
  let setIndex: number | null = null;
  let offset: number | null = null;
  let hit: boolean | null = null;
  let evicted: CacheEviction | null = null;
  let hits = 0;
  let misses = 0;
  let accesses = 0;
  let activeSet: number | null = null;
  let activeWay: number | null = null;
  let age = 0;
  let lastAction: CacheAction | null = null;
  let halted = false;
  let output = '';
  let executed = 0;

  const snapshot = (): CacheMachineState => ({
    sets: sets.map((set) => ({
      index: set.index,
      lines: set.lines.map((line) => ({ ...line })),
    })),
    setCount,
    ways,
    blockSize,
    offsetBits,
    indexBits,
    tagBits,
    address,
    tag,
    setIndex,
    offset,
    hit,
    evicted: evicted ? { ...evicted } : null,
    hits,
    misses,
    accesses,
    hitRate: accesses === 0 ? 0 : hits / accesses,
    activeSet,
    activeWay,
    lastAction,
    halted,
  });

  const steps: ExecutionStep<CacheMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration: `${setCount} sets, ${ways} way${ways === 1 ? '' : 's'}, ${blockSize}-byte blocks. The cache starts cold.`,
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
  };

  for (const command of commands) {
    if (executed >= limit) break;
    address = command.address;
    offset = address & (blockSize - 1);
    setIndex = (address >> offsetBits) & (setCount - 1);
    tag = address >> (offsetBits + indexBits);
    const set = sets[setIndex];
    activeSet = setIndex;
    evicted = null;

    let way = set.lines.findIndex((line) => line.valid && line.tag === tag);
    hit = way !== -1;

    if (hit) {
      const line = set.lines[way];
      line.age = ++age;
      if (command.kind === 'write') line.dirty = true;
      hits += 1;
    } else {
      way = set.lines.findIndex((line) => !line.valid);
      if (way === -1) {
        way = set.lines.reduce(
          (best, line, index) => (line.age < set.lines[best].age ? index : best),
          0,
        );
        const old = set.lines[way];
        evicted = {
          set: setIndex,
          way,
          tag: old.tag,
          block: old.block,
          dirty: old.dirty,
        };
      }
      set.lines[way] = {
        valid: true,
        tag,
        block: address - offset,
        age: ++age,
        dirty: command.kind === 'write',
      };
      misses += 1;
    }

    activeWay = way;
    accesses += 1;
    const rate = hits / accesses;
    lastAction = {
      id: executed,
      label: `${command.kind.toUpperCase()} 0x${address.toString(16).toUpperCase().padStart(2, '0')}`,
      detail: `${hit ? 'Hit' : 'Miss'} in set ${setIndex}, way ${way}. ${evicted ? `Evicted tag ${evicted.tag} from way ${evicted.way}.` : ''} Hit rate ${(rate * 100).toFixed(0)}%.`,
    };
    pushStep(command.span, lastAction.detail);
    executed += 1;
  }

  if (executed >= limit && commands.length > executed) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true, error: message });
    return steps;
  }

  halted = true;
  output += `${hits} hits, ${misses} misses, ${accesses} accesses, ${((accesses ? hits / accesses : 0) * 100).toFixed(0)}% hit rate\n`;
  lastAction = {
    id: executed,
    label: 'done',
    detail: output.trim(),
  };
  pushStep(null, lastAction.detail, { isHalted: true });
  return steps;
}
