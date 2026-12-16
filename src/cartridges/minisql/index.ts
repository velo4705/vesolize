import type { LanguageCartridge } from '../../types/cartridge';
import { MiniSqlStage } from './MiniSqlStage';
import { compileMiniSqlTrace, type MiniSqlMachineState } from './interpreter';

export const minisqlCartridge: LanguageCartridge<MiniSqlMachineState> = {
  id: 'minisql',
  name: 'Mini-SQL',
  category: 'low-level',
  difficulty: 'beginner',
  dsaConceptTag: 'Relational Table Pipelines',
  summary:
    'Mini-SQL runs a small SELECT pipeline over two in-memory tables. Rows move through loading, filtering, sorting, column projection, and a limit.',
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
