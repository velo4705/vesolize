import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

const VIRTUAL_BITS = 12;
const VPN_BITS = 4;
const OFFSET_BITS = 8;
const PAGE_SIZE = 1 << OFFSET_BITS;
const PAGE_COUNT = 1 << VPN_BITS;
const FRAME_COUNT = 4;
const TLB_ENTRIES = 2;

export interface VmemTlbEntry {
  index: number;
  virtualPage: number | null;
  frame: number | null;
  age: number;
}

export interface VmemPageEntry {
  virtualPage: number;
  valid: boolean;
  frame: number | null;
  dirty: boolean;
  age: number;
}

export interface VmemFrame {
  frame: number;
  virtualPage: number | null;
  dirty: boolean;
  age: number;
}

export type VmemStage =
  | 'split'
  | 'tlb'
  | 'page-table'
  | 'memory'
  | 'disk'
  | null;

export interface VmemAction {
  id: number;
  label: string;
  detail: string;
}

export interface VmemMachineState {
  address: number | null;
  virtualPage: number | null;
  offset: number | null;
  physicalAddress: number | null;
  tlb: VmemTlbEntry[];
  pageTable: VmemPageEntry[];
  frames: VmemFrame[];
  disk: number[];
  tlbHit: boolean | null;
  pageFault: boolean | null;
  evictedPage: number | null;
  evictedFrame: number | null;
  tlbHits: number;
  tlbMisses: number;
  pageFaults: number;
  accesses: number;
  activeStage: VmemStage;
  lastAction: VmemAction | null;
  halted: boolean;
}

interface VmemCommand {
  kind: 'ACCESS' | 'WRITE';
  address: number;
  span: TokenSpan;
}

function parseCommands(code: string): {
  commands: VmemCommand[];
  error?: string;
  span?: TokenSpan;
} {
  const commands: VmemCommand[] = [];
  let offset = 0;

  for (const raw of code.split('\n')) {
    const line = raw.split(';')[0].trim();
    const span = { from: offset, to: offset + raw.length };
    offset += raw.length + 1;
    if (!line) continue;

    const match = line.match(/^(ACCESS|WRITE)\s+(\S+)$/i);
    if (!match) return { commands, error: `Unknown command "${line}".`, span };
    const addressText = match[2];
    const address = /^0x[0-9a-f]+$/i.test(addressText)
      ? Number.parseInt(addressText.slice(2), 16)
      : /^\d+$/.test(addressText)
        ? Number(addressText)
        : Number.NaN;
    if (!Number.isInteger(address) || address < 0 || address >= 1 << VIRTUAL_BITS) {
      return {
        commands,
        error: `Address ${addressText} must fit in ${VIRTUAL_BITS} bits.`,
        span,
      };
    }
    commands.push({
      kind: match[1].toUpperCase() as 'ACCESS' | 'WRITE',
      address,
      span,
    });
  }

  return { commands };
}

function emptyState(): VmemMachineState {
  return {
    address: null,
    virtualPage: null,
    offset: null,
    physicalAddress: null,
    tlb: Array.from({ length: TLB_ENTRIES }, (_, index) => ({
      index,
      virtualPage: null,
      frame: null,
      age: 0,
    })),
    pageTable: Array.from({ length: PAGE_COUNT }, (_, virtualPage) => ({
      virtualPage,
      valid: false,
      frame: null,
      dirty: false,
      age: 0,
    })),
    frames: Array.from({ length: FRAME_COUNT }, (_, frame) => ({
      frame,
      virtualPage: null,
      dirty: false,
      age: 0,
    })),
    disk: [],
    tlbHit: null,
    pageFault: null,
    evictedPage: null,
    evictedFrame: null,
    tlbHits: 0,
    tlbMisses: 0,
    pageFaults: 0,
    accesses: 0,
    activeStage: null,
    lastAction: null,
    halted: false,
  };
}

export function compileVmemTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<VmemMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const parsed = parseCommands(code);

  if (parsed.error) {
    return [
      {
        stepIndex: 0,
        activeSpan: parsed.span ?? null,
        narration: `I can't run this memory trace yet: ${parsed.error}`,
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  const tlb: VmemTlbEntry[] = Array.from({ length: TLB_ENTRIES }, (_, index) => ({
    index,
    virtualPage: null,
    frame: null,
    age: 0,
  }));
  const pageTable: VmemPageEntry[] = Array.from({ length: PAGE_COUNT }, (_, virtualPage) => ({
    virtualPage,
    valid: false,
    frame: null,
    dirty: false,
    age: 0,
  }));
  const frames: VmemFrame[] = Array.from({ length: FRAME_COUNT }, (_, frame) => ({
    frame,
    virtualPage: null,
    dirty: false,
    age: 0,
  }));
  const disk: number[] = [];

  let address: number | null = null;
  let virtualPage: number | null = null;
  let offset: number | null = null;
  let physicalAddress: number | null = null;
  let tlbHit: boolean | null = null;
  let pageFault: boolean | null = null;
  let evictedPage: number | null = null;
  let evictedFrame: number | null = null;
  let tlbHits = 0;
  let tlbMisses = 0;
  let pageFaults = 0;
  let accesses = 0;
  let activeStage: VmemStage = null;
  let lastAction: VmemAction | null = null;
  let halted = false;
  let output = '';
  let executed = 0;
  let age = 0;

  const snapshot = (): VmemMachineState => ({
    address,
    virtualPage,
    offset,
    physicalAddress,
    tlb: tlb.map((entry) => ({ ...entry })),
    pageTable: pageTable.map((entry) => ({ ...entry })),
    frames: frames.map((frame) => ({ ...frame })),
    disk: [...disk],
    tlbHit,
    pageFault,
    evictedPage,
    evictedFrame,
    tlbHits,
    tlbMisses,
    pageFaults,
    accesses,
    activeStage,
    lastAction,
    halted,
  });

  const steps: ExecutionStep<VmemMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'A 12-bit virtual address is split into a 4-bit VPN and an 8-bit offset. The TLB has 2 entries, the page table has 16, and RAM has 4 frames.',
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

  const fillTlb = (vpn: number, frame: number) => {
    let entry = tlb.find((item) => item.virtualPage === null);
    if (!entry) {
      entry = tlb.reduce((best, item) => (item.age < best.age ? item : best), tlb[0]);
    }
    entry.virtualPage = vpn;
    entry.frame = frame;
    entry.age = ++age;
  };

  for (const command of parsed.commands) {
    if (executed >= limit) break;
    address = command.address;
    virtualPage = (address >> OFFSET_BITS) & (PAGE_COUNT - 1);
    offset = address & (PAGE_SIZE - 1);
    physicalAddress = null;
    tlbHit = null;
    pageFault = null;
    evictedPage = null;
    evictedFrame = null;
    accesses += 1;
    activeStage = 'split';
    lastAction = {
      id: executed,
      label: 'Split address',
      detail: `0x${address.toString(16).toUpperCase().padStart(3, '0')} becomes VPN ${virtualPage}, offset 0x${offset.toString(16).toUpperCase().padStart(2, '0')}.`,
    };
    pushStep(command.span, lastAction.detail);

    const entry = tlb.find((item) => item.virtualPage === virtualPage);
    tlbHit = Boolean(entry);
    activeStage = 'tlb';

    let frame: number;
    if (entry && entry.frame !== null) {
      frame = entry.frame;
      entry.age = ++age;
      tlbHits += 1;
      lastAction = {
        id: executed,
        label: 'TLB hit',
        detail: `VPN ${virtualPage} is in the TLB and maps to frame ${frame}.`,
      };
      pushStep(command.span, lastAction.detail);
    } else {
      tlbMisses += 1;
      lastAction = {
        id: executed,
        label: 'TLB miss',
        detail: `VPN ${virtualPage} is not in the TLB. Walk the page table.`,
      };
      pushStep(command.span, lastAction.detail);

      activeStage = 'page-table';
      const page = pageTable[virtualPage];
      pageFault = !page.valid;
      if (page.valid && page.frame !== null) {
        frame = page.frame;
        page.age = ++age;
        fillTlb(virtualPage, frame);
        lastAction = {
          id: executed,
          label: 'Page table hit',
          detail: `Page ${virtualPage} is valid in frame ${frame}. Fill the TLB.`,
        };
        pushStep(command.span, lastAction.detail);
      } else {
        pageFaults += 1;
        let frameIndex = frames.findIndex((item) => item.virtualPage === null);
        if (frameIndex === -1) {
          frameIndex = frames.reduce(
            (best, item, index) => (item.age < frames[best].age ? index : best),
            0,
          );
          const evicted = frames[frameIndex];
          if (evicted.virtualPage !== null) {
            evictedPage = evicted.virtualPage;
            evictedFrame = frameIndex;
            if (!disk.includes(evicted.virtualPage)) disk.push(evicted.virtualPage);
            pageTable[evicted.virtualPage] = {
              ...pageTable[evicted.virtualPage],
              valid: false,
              frame: null,
              age: 0,
            };
            for (const tlbEntry of tlb) {
              if (tlbEntry.virtualPage === evicted.virtualPage) {
                tlbEntry.virtualPage = null;
                tlbEntry.frame = null;
                tlbEntry.age = 0;
              }
            }
          }
        }

        frame = frameIndex;
        const diskIndex = disk.indexOf(virtualPage);
        if (diskIndex >= 0) disk.splice(diskIndex, 1);

        frames[frame] = {
          frame,
          virtualPage,
          dirty: false,
          age: ++age,
        };
        pageTable[virtualPage] = {
          virtualPage,
          valid: true,
          frame,
          dirty: false,
          age,
        };
        fillTlb(virtualPage, frame);

        activeStage = evictedPage !== null ? 'disk' : 'memory';
        lastAction = {
          id: executed,
          label: 'Page fault',
          detail:
            evictedPage !== null
              ? `Page fault. Evict VPN ${evictedPage} from frame ${evictedFrame} to disk, then load VPN ${virtualPage} into frame ${frame}.`
              : `Page fault. Load VPN ${virtualPage} into empty frame ${frame}.`,
        };
        pushStep(command.span, lastAction.detail);
      }
    }

    physicalAddress = frame * PAGE_SIZE + offset;
    if (command.kind === 'WRITE') {
      pageTable[virtualPage].dirty = true;
      frames[frame].dirty = true;
    }
    frames[frame].age = ++age;
    pageTable[virtualPage].age = age;
    activeStage = 'memory';
    lastAction = {
      id: executed,
      label: command.kind === 'WRITE' ? 'Write physical address' : 'Read physical address',
      detail: `${command.kind} 0x${physicalAddress.toString(16).toUpperCase().padStart(3, '0')} in frame ${frame}, offset 0x${offset.toString(16).toUpperCase().padStart(2, '0')}${command.kind === 'WRITE' ? ', marked dirty' : ''}.`,
    };
    pushStep(command.span, lastAction.detail);
  }

  if (executed >= limit && parsed.commands.length > 0) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true, error: message });
    return steps;
  }

  halted = true;
  activeStage = null;
  output += `TLB hits: ${tlbHits}, TLB misses: ${tlbMisses}, page faults: ${pageFaults}, accesses: ${accesses}\n`;
  lastAction = {
    id: executed,
    label: 'done',
    detail: output.trim(),
  };
  pushStep(null, lastAction.detail, { isHalted: true });
  return steps;
}
