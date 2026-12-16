import type { LanguageCartridge } from '../../types/cartridge';
import { VmemStage } from './VmemStage';
import { compileVmemTrace, type VmemMachineState } from './interpreter';

const tlbDemo = `ACCESS 0x2A4
ACCESS 0x2A4
ACCESS 0x2A4`;

const swapDemo = `ACCESS 0x000
ACCESS 0x100
ACCESS 0x200
ACCESS 0x300
ACCESS 0x400`;

const thrashDemo = `ACCESS 0x000
ACCESS 0x100
ACCESS 0x200
ACCESS 0x300
ACCESS 0x400
ACCESS 0x000
ACCESS 0x100
ACCESS 0x200
ACCESS 0x300
ACCESS 0x400`;

const dirtyDemo = `WRITE 0x000
WRITE 0x100
WRITE 0x200
WRITE 0x300
WRITE 0x400`;

export const vmemCartridge: LanguageCartridge<VmemMachineState> = {
  id: 'vmem',
  name: 'Virtual Memory & TLB',
  category: 'low-level',
  difficulty: 'intermediate',
  dsaConceptTag: 'Page Tables, TLB & Page Faults',
  summary:
    'A 12-bit virtual address is split into a 4-bit VPN and an 8-bit offset. A 2-entry TLB and a 16-entry page table map virtual pages into 4 physical frames, with disk swap when a frame is evicted.',
  dsaTakeaway:
    'Virtual memory is an indirection table plus a cache for that table. The TLB speeds up the common lookup, the page table holds the full mapping, and LRU decides which frame to evict.',
  cheatSheet: [
    {
      command: 'ACCESS 0x2A4',
      label: 'Read an address',
      description: 'Look up a 12-bit virtual address.',
      trySnippet: tlbDemo,
      displaySnippet: 'ACCESS 0x2A4',
    },
    {
      command: 'WRITE 0x510',
      label: 'Write an address',
      description: 'A write marks the page dirty.',
      trySnippet: dirtyDemo,
      displaySnippet: 'WRITE 0x000',
    },
    {
      command: 'VPN | offset',
      label: 'Address split',
      description: 'The top 4 bits choose a virtual page, and the low 8 bits choose a byte in it.',
      trySnippet: tlbDemo,
      displaySnippet: '0x2A4 = VPN 2, offset 0xA4',
    },
    {
      command: 'TLB',
      label: 'Translation cache',
      description: 'Two recent VPN-to-frame mappings.',
      trySnippet: tlbDemo,
      displaySnippet: 'two entries',
    },
    {
      command: 'page table',
      label: 'Full mapping',
      description: 'Sixteen entries, one per virtual page. Invalid entries fault.',
      trySnippet: swapDemo,
      displaySnippet: '16 entries',
    },
    {
      command: 'page fault',
      label: 'Load or swap',
      description: 'A missing page is loaded into a free frame or swapped in from disk.',
      trySnippet: swapDemo,
      displaySnippet: 'fill all four frames',
    },
    {
      command: 'LRU',
      label: 'Eviction policy',
      description: 'The least recently used frame is evicted when memory is full.',
      trySnippet: thrashDemo,
      displaySnippet: 'five pages, four frames',
    },
  ],
  examples: [
    {
      id: 'tlb-hit-miss',
      title: 'TLB Hit vs. Miss',
      description: 'The first access faults and fills the TLB. The next two are TLB hits.',
      code: tlbDemo,
    },
    {
      id: 'page-fault-swap',
      title: 'Page Fault & Disk Swap',
      description: 'Four pages fill RAM, then the fifth evicts the LRU page to disk.',
      code: swapDemo,
    },
    {
      id: 'thrashing',
      title: '4-Frame Thrashing Demo',
      description: 'Five pages cycle through four frames, causing a fault almost every time.',
      code: thrashDemo,
    },
    {
      id: 'dirty-writes',
      title: 'Dirty Bit Write Tracking',
      description: 'Every write marks its page dirty. The first eviction sends a dirty page to disk.',
      code: dirtyDemo,
    },
  ],
  compileTrace: compileVmemTrace,
  StageComponent: VmemStage,
};
