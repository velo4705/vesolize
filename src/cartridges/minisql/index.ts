import type { LanguageCartridge, SubCartridge } from '../../types/cartridge';
import { MiniSqlStage } from './MiniSqlStage';
import { compileMiniSqlTrace, type MiniSqlMachineState } from './interpreter';
import { compileRelationalAlgebraTrace } from './relationalAlgebra';

export const minisqlCartridge: LanguageCartridge<MiniSqlMachineState> = {
  id: 'minisql',
  name: 'Relational Query',
  category: 'low-level',
  difficulty: 'beginner',
  featuredRank: 5,
  dsaConceptTag: 'Relational Table Pipelines',
  summary:
    'Relational Query runs table pipelines over two in-memory relations. The Mini-SQL dialect uses SELECT syntax, and the algebra dialect uses sigma for selection and pi for projection.',
  dsaTakeaway:
    'A query is a pipeline of array operations. Filtering is a predicate, sorting is a comparator, and projection is picking fields from each row.',
  cheatSheet: [
    {
      command: 'SELECT ... FROM ...',
      label: 'Pick a table',
      description: 'Choose columns from users or orders.',
      trySnippet: 'SELECT * FROM users',
    },
    {
      command: 'WHERE',
      label: 'Filter rows',
      description: 'Keep rows where a column matches a condition.',
      trySnippet: 'SELECT * FROM users WHERE active = 0',
    },
    {
      command: 'ORDER BY',
      label: 'Sort rows',
      description: 'Sort by a column in ascending or descending order.',
      trySnippet: 'SELECT * FROM orders ORDER BY total ASC',
    },
    {
      command: 'LIMIT',
      label: 'Take the first n',
      description: 'Keep only the first n rows after sorting.',
      trySnippet: 'SELECT * FROM orders ORDER BY total DESC LIMIT 2',
    },
    {
      command: 'SELECT cols',
      label: 'Project columns',
      description: 'Keep only the named columns.',
      trySnippet: 'SELECT name, role FROM users',
    },
  ],
  examples: [
    {
      id: 'filter-active',
      title: 'Filter Active Users',
      description: 'WHERE active = 1 scans each user row and keeps the matches.',
      code: 'SELECT * FROM users WHERE active = 1',
    },
    {
      id: 'top-spenders',
      title: 'Top Spenders (ORDER BY)',
      description: 'Sort the orders table by total, largest first.',
      code: 'SELECT * FROM orders ORDER BY total DESC',
    },
    {
      id: 'limit-top-three',
      title: 'Limit Top 3',
      description: 'Sort by total and keep only the first three rows.',
      code: 'SELECT * FROM orders ORDER BY total DESC LIMIT 3',
    },
    {
      id: 'specific-columns',
      title: 'Select Specific Columns',
      description: 'Filter, sort, and project down to name and city.',
      code: 'SELECT name, city FROM users WHERE active = 1 ORDER BY name ASC',
    },
  ],
  compileTrace: compileMiniSqlTrace,
  StageComponent: MiniSqlStage,
};

const relationalVariants: SubCartridge<MiniSqlMachineState>[] = [
  {
    id: 'sql',
    name: 'Mini-SQL',
    badge: 'SQL',
    summary:
      'A SELECT pipeline over users and orders with WHERE, ORDER BY, projection, and LIMIT.',
    dsaTakeaway: minisqlCartridge.dsaTakeaway,
    cheatSheet: minisqlCartridge.cheatSheet,
    examples: minisqlCartridge.examples,
  },
  {
    id: 'algebra',
    name: 'Relational Algebra (σ / π)',
    badge: 'Algebra',
    summary:
      'Write the pipeline as operators: sigma filters rows, pi chooses columns, and pipes or parentheses compose them.',
    dsaTakeaway:
      'Selection and projection are the two fundamental table transforms: a predicate on rows and a map over columns.',
    cheatSheet: [
      {
        command: 'σ active=1 (users)',
        label: 'Selection',
        description: 'Keep rows that satisfy the predicate.',
        trySnippet: 'σ active=1 (users)',
        displaySnippet: 'σ active=1 (users)',
      },
      {
        command: 'π name,city (users)',
        label: 'Projection',
        description: 'Keep only the named columns.',
        trySnippet: 'π name,city (users)',
        displaySnippet: 'π name,city (users)',
      },
      {
        command: 'π name,city (σ active=1 (users))',
        label: 'Compose',
        description: 'Filter first, then project.',
        trySnippet: 'π name,city (σ active=1 (users))',
        displaySnippet: 'π name,city (σ active=1 (users))',
      },
      {
        command: 'orders | σ total>100 | π id,total',
        label: 'Pipe',
        description: 'The pipe form reads left to right.',
        trySnippet: 'orders | σ total>100 | π id,total',
        displaySnippet: 'orders | σ total>100 | π id,total',
      },
    ],
    examples: [
      {
        id: 'selection',
        title: 'Selection (σ)',
        description: 'Only active users survive the predicate.',
        code: 'σ active=1 (users)',
      },
      {
        id: 'projection',
        title: 'Projection (π)',
        description: 'Keep the name and city columns.',
        code: 'π name,city (users)',
      },
      {
        id: 'composed',
        title: 'Composed σ then π',
        description: 'Filter active users, then project their names and cities.',
        code: 'π name,city (σ active=1 (users))',
      },
      {
        id: 'piped',
        title: 'Piped Orders',
        description: 'Read orders, filter totals above 100, then project two columns.',
        code: 'orders | σ total>100 | π id,total',
      },
    ],
    compileTrace: compileRelationalAlgebraTrace,
  },
];

minisqlCartridge.subCartridges = relationalVariants;
