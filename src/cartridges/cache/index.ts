import type { LanguageCartridge } from '../../types/cartridge';
import { CacheStage } from './CacheStage';
import { compileCacheTrace, type CacheMachineState } from './interpreter';

const spatial = `CACHE 4 2 4
READ 0x00
READ 0x01
READ 0x02
READ 0x03`;

const temporal = `CACHE 4 2 4
READ 0x08
READ 0x08
READ 0x08
READ 0x08`;

const conflict = `CACHE 4 2 4
READ 0x00
READ 0x10
READ 0x20
READ 0x00`;

const thrashing = `CACHE 4 2 4
READ 0x00
READ 0x10
READ 0x20
READ 0x00
READ 0x10
READ 0x20`;

const writes = `CACHE 4 2 4
READ 0x04
WRITE 0x04
READ 0x04`;

export const cacheCartridge: LanguageCartridge<CacheMachineState> = {
  id: 'cache',
  name: 'L1 Cache Simulator',
  category: 'low-level',
  difficulty: 'intermediate',
  dsaConceptTag: 'Memory Hierarchy & LRU Eviction',
  summary:
    'An L1 cache keeps recently used memory blocks close to the CPU. Each address splits into a tag, a set index, and a block offset, and a set-associative lookup decides hit or miss.',
  dsaTakeaway:
    'Caches trade a small fast array for a large slow memory. LRU eviction is a policy choice, and locality determines whether that policy actually pays off.',
  cheatSheet: [
    {
      command: 'CACHE 4 2 4',
      label: 'Geometry',
      description: '4 sets, 2 ways per set, and 4-byte blocks. Defaults if omitted.',
      trySnippet: spatial,
      displaySnippet: 'CACHE 4 2 4',
    },
    {
      command: 'READ 0x00',
      label: 'Read an address',
      description: 'Look up an address and update recency.',
      trySnippet: spatial,
      displaySnippet: 'READ 0x00',
    },
    {
      command: 'WRITE 0x04',
      label: 'Write an address',
      description: 'A hit marks the line dirty. A miss fetches the block first.',
      trySnippet: writes,
      displaySnippet: 'READ 0x04\nWRITE 0x04',
    },
    {
      command: 'tag | set | offset',
      label: 'Address split',
      description: 'The offset picks a byte in the block, the set picks a row, and the tag identifies the block.',
      trySnippet: conflict,
      displaySnippet: '0x10 = tag 0, set 0, offset 0',
    },
    {
      command: 'LRU',
      label: 'Least recently used',
      description: 'When a set is full, the line with the oldest access age is evicted.',
      trySnippet: conflict,
      displaySnippet: 'three blocks fighting over two ways',
    },
    {
      command: 'hit rate',
      label: 'Measure locality',
      description: 'Hits divided by accesses. Repeated and nearby addresses raise it.',
      trySnippet: temporal,
      displaySnippet: 'READ 0x08 four times',
    },
  ],
  examples: [
    {
      id: 'spatial-locality',
      title: 'Spatial Locality (0x00..0x03)',
      description: 'Four nearby bytes share one block, so only the first access misses.',
      code: spatial,
    },
    {
      id: 'temporal-locality',
      title: 'Temporal Locality Loop',
      description: 'The same address is read four times after the first miss.',
      code: temporal,
    },
    {
      id: 'conflict-lru',
      title: 'Conflict Miss & LRU Eviction',
      description: 'Three blocks map to the same set. The oldest line is evicted.',
      code: conflict,
    },
    {
      id: 'thrashing',
      title: 'Thrashing Demo',
      description: 'Three addresses fight for two ways, so almost every access evicts the next one.',
      code: thrashing,
    },
  ],
  compileTrace: compileCacheTrace,
  StageComponent: CacheStage,
};
