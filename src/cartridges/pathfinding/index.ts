import type { LanguageCartridge, SubCartridge } from '../../types/cartridge';
import { PathfindingStage } from './PathfindingStage';
import {
  compileAStarTrace,
  compileDijkstraTrace,
  type PathfindingMachineState,
} from './interpreter';

const corridor = `S.....
......
.....E`;

const uTrap = `S.....
.####.
.#..#.
.#E.#.
.#..#.
.#....`;

const mud = `S~~~~E
......`;

const maze = `S.#.....
.#.#.###
.#.#...#
.#.###.#
.#.....#
.....#.E`;

const examples = [
  {
    id: 'corridor',
    title: 'Simple Corridor (S to E)',
    description: 'Open ground with no walls. Every move costs 1.',
    code: corridor,
  },
  {
    id: 'u-trap',
    title: 'U-Shaped Wall Trap (Dijkstra vs A*)',
    description: 'The target sits inside a wall pocket. Compare how many cells each algorithm expands.',
    code: uTrap,
  },
  {
    id: 'mud',
    title: 'Weighted Mud Detour (~)',
    description: 'Mud costs 3, so the cheap route goes around it.',
    code: mud,
  },
  {
    id: 'maze',
    title: 'Maze Shortest Path',
    description: 'A wall maze where the optimal route has to weave.',
    code: maze,
  },
];

export const pathfindingCartridge: LanguageCartridge<PathfindingMachineState> = {
  id: 'pathfinding',
  name: 'Pathfinding Grid',
  category: 'low-level',
  difficulty: 'beginner',
  featuredRank: 12,
  dsaConceptTag: 'Shortest-Path Graphs & Priority Queues',
  summary:
    'Pathfinding turns a map into a weighted graph. The frontier is a min-priority queue, and each pop settles the cheapest known route to a cell.',
  dsaTakeaway:
    'Dijkstra expands by g, and A* expands by g + h. A consistent heuristic keeps A* optimal while usually exploring fewer cells.',
  cheatSheet: [
    {
      command: 'S E',
      label: 'Start and end',
      description: 'The grid needs exactly one S and one E.',
      trySnippet: corridor,
      displaySnippet: 'S.....E',
    },
    {
      command: '.',
      label: 'Open ground',
      description: 'Cost 1.',
      trySnippet: corridor,
    },
    {
      command: '~',
      label: 'Mud',
      description: 'Cost 3.',
      trySnippet: mud,
    },
    {
      command: '#',
      label: 'Wall',
      description: 'Impassable.',
      trySnippet: maze,
    },
    {
      command: 'g / f',
      label: 'Scores',
      description: 'g is the cost so far. f is g plus the heuristic.',
      trySnippet: uTrap,
    },
    {
      command: 'priority queue',
      label: 'Frontier',
      description: 'The lowest f pops first.',
      trySnippet: uTrap,
    },
    {
      command: 'path',
      label: 'Traceback',
      description: 'Follow parent links from E back to S.',
      trySnippet: maze,
    },
  ],
  examples,
  compileTrace: compileDijkstraTrace,
  StageComponent: PathfindingStage,
  subCartridges: [
    {
      id: 'dijkstra',
      name: "Dijkstra's Algorithm",
      badge: 'g only',
      summary: 'Pop the lowest g. The heuristic is always zero.',
      dsaTakeaway:
        'Dijkstra is optimal for non-negative weights because the cheapest unvisited node cannot be improved later.',
      cheatSheet: [
        {
          command: 'g',
          label: 'Cost so far',
          description: 'The frontier pops the smallest g.',
          trySnippet: uTrap,
        },
      ],
      examples,
    },
    {
      id: 'astar',
      name: 'A* Search (Manhattan Heuristic)',
      badge: 'g + h',
      summary: 'Pop the lowest g + Manhattan distance to E.',
      dsaTakeaway:
        'A* focuses the search toward the target. With an admissible, consistent heuristic it returns the same optimal path.',
      cheatSheet: [
        {
          command: 'f = g + h',
          label: 'Heuristic score',
          description: 'h is the Manhattan distance to E.',
          trySnippet: uTrap,
        },
      ],
      examples,
      compileTrace: compileAStarTrace,
    },
  ] satisfies SubCartridge<PathfindingMachineState>[],
};

export type { PathfindingMachineState };
