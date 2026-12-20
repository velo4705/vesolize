import type { LanguageCartridge } from '../../types/cartridge';
import { HashRingStage } from './HashRingStage';
import { compileHashRingTrace, type HashRingMachineState } from './interpreter';

const threeServers = `ADD_NODE "Server-A"
ADD_NODE "Server-B"
ADD_NODE "Server-C"
PUT_KEY "user:42"
PUT_KEY "cart:9"
PUT_KEY "session:7"`;

const crash = `ADD_NODE "Server-A"
ADD_NODE "Server-B"
ADD_NODE "Server-C"
PUT_KEY "user:42"
PUT_KEY "cart:9"
PUT_KEY "session:7"
REMOVE_NODE "Server-B"`;

const scale = `ADD_NODE "Server-A"
ADD_NODE "Server-B"
PUT_KEY "user:42"
PUT_KEY "cart:9"
PUT_KEY "session:7"
ADD_NODE "Server-C"`;

const hotspot = `ADD_NODE "Server-A"
ADD_NODE "Server-B"
ADD_NODE "Server-C"
PUT_KEY "hot:1"
PUT_KEY "hot:2"
PUT_KEY "hot:3"
PUT_KEY "hot:4"
PUT_KEY "hot:5"`;

export const hashringCartridge: LanguageCartridge<HashRingMachineState> = {
  id: 'hashring',
  name: 'Consistent Hash Ring',
  category: 'low-level',
  difficulty: 'intermediate',
  dsaConceptTag: 'Distributed Sharding & Ring Topology',
  summary:
    'A consistent hash ring places servers and keys on a 360-degree circle. Each key walks clockwise to the first server, so adding or removing one server moves only the keys near it.',
  dsaTakeaway:
    'Consistent hashing minimizes reshuffling when membership changes. The ring is a sorted map plus a successor query, and virtual nodes usually smooth out the load.',
  cheatSheet: [
    {
      command: 'ADD_NODE "Server-A"',
      label: 'Add a server',
      description: 'Hash the server name onto the ring.',
      trySnippet: threeServers,
    },
    {
      command: 'PUT_KEY "user:42"',
      label: 'Place a key',
      description: 'Hash the key and assign it clockwise.',
      trySnippet: threeServers,
    },
    {
      command: 'REMOVE_NODE "Server-B"',
      label: 'Remove a server',
      description: 'Only that server’s keys migrate.',
      trySnippet: crash,
    },
    {
      command: 'clockwise',
      label: 'Successor lookup',
      description: 'Walk from the key angle to the next server angle, wrapping at 360.',
      trySnippet: threeServers,
    },
    {
      command: 'migration',
      label: 'Minimal movement',
      description: 'Membership changes show which keys moved.',
      trySnippet: crash,
    },
    {
      command: 'load',
      label: 'Distribution',
      description: 'Uneven angles create uneven server load.',
      trySnippet: hotspot,
    },
  ],
  examples: [
    {
      id: 'three-servers',
      title: '3-Server Key Distribution',
      description: 'Three servers and three keys land on the ring.',
      code: threeServers,
    },
    {
      id: 'crash',
      title: 'Node Crash & Minimal Key Migration',
      description: 'Removing Server-B moves only its keys to the next clockwise server.',
      code: crash,
    },
    {
      id: 'scale',
      title: 'Scaling Up (ADD_NODE)',
      description: 'A fourth server takes a slice from its neighbors.',
      code: scale,
    },
    {
      id: 'hotspot',
      title: 'Hotspot Skew Demo',
      description: 'Five related keys can pile onto one server when the angles cluster.',
      code: hotspot,
    },
  ],
  compileTrace: compileHashRingTrace,
  StageComponent: HashRingStage,
};
