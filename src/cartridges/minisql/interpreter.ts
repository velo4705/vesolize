import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export type SqlValue = string | number;
export type SqlRowValues = Record<string, SqlValue>;
export type RowStatus = 'pending' | 'pass' | 'fail' | 'kept' | 'limited';

export interface SqlTable {
  name: string;
  columns: string[];
  rows: SqlRowValues[];
}

export interface SqlRowView {
  id: number;
  values: SqlRowValues;
  status: RowStatus;
}

export type SqlPhase = 'idle' | 'load' | 'filter' | 'sort' | 'project' | 'limit' | 'done';

export interface SqlAction {
  id: number;
  label: string;
  detail: string;
}

export interface MiniSqlMachineState {
  tables: SqlTable[];
  activeTable: string;
  allColumns: string[];
  selectedColumns: string[];
  rows: SqlRowView[];
  phase: SqlPhase;
  query: string;
  activeRowId: number | null;
  limit: number | null;
  lastAction: SqlAction | null;
}

const SAMPLE_TABLES: SqlTable[] = [
  {
    name: 'users',
    columns: ['id', 'name', 'role', 'active', 'city'],
    rows: [
      { id: 1, name: 'Ada', role: 'engineer', active: 1, city: 'London' },
      { id: 2, name: 'Grace', role: 'admiral', active: 1, city: 'New York' },
      { id: 3, name: 'Linus', role: 'maintainer', active: 0, city: 'Helsinki' },
      { id: 4, name: 'Margaret', role: 'director', active: 1, city: 'Houston' },
      { id: 5, name: 'Ken', role: 'researcher', active: 0, city: 'Boston' },
    ],
  },
  {
    name: 'orders',
    columns: ['id', 'user_id', 'total', 'status'],
    rows: [
      { id: 101, user_id: 1, total: 42, status: 'paid' },
      { id: 102, user_id: 2, total: 180, status: 'paid' },
      { id: 103, user_id: 1, total: 75, status: 'pending' },
      { id: 104, user_id: 4, total: 120, status: 'paid' },
      { id: 105, user_id: 5, total: 60, status: 'refunded' },
      { id: 106, user_id: 2, total: 240, status: 'paid' },
    ],
  },
];

interface SqlToken {
  text: string;
  upper: string;
  from: number;
  to: number;
  kind: 'word' | 'number' | 'string' | 'symbol';
}

interface SqlQuery {
  table: string;
  columns: string[] | 'all';
  where?: { column: string; op: string; value: SqlValue; span: TokenSpan };
  order?: { column: string; direction: 'ASC' | 'DESC'; span: TokenSpan };
  limit?: { value: number; span: TokenSpan };
  fromSpan: TokenSpan;
  selectSpan: TokenSpan;
}

function tokenize(source: string): { tokens: SqlToken[]; error?: string; span?: TokenSpan } {
  const tokens: SqlToken[] = [];
  let index = 0;

  while (index < source.length) {
    const char = source[index];
    if (/\s/.test(char)) {
      index += 1;
      continue;
    }

    const start = index;
    if (char === "'" || char === '"') {
      const quote = char;
      index += 1;
      while (index < source.length && source[index] !== quote) index += 1;
      if (index >= source.length) {
        return {
          tokens,
          error: 'A quoted string is missing its closing quote.',
          span: { from: start, to: source.length },
        };
      }
      index += 1;
      tokens.push({
        text: source.slice(start + 1, index - 1),
        upper: source.slice(start + 1, index - 1).toUpperCase(),
        from: start,
        to: index,
        kind: 'string',
      });
      continue;
    }

    if (/[0-9]/.test(char)) {
      while (index < source.length && /[0-9]/.test(source[index])) index += 1;
      const text = source.slice(start, index);
      tokens.push({ text, upper: text, from: start, to: index, kind: 'number' });
      continue;
    }

    if (/[A-Za-z_]/.test(char)) {
      while (index < source.length && /[A-Za-z0-9_]/.test(source[index])) index += 1;
      const text = source.slice(start, index);
      tokens.push({ text, upper: text.toUpperCase(), from: start, to: index, kind: 'word' });
      continue;
    }

    if (char === '!' && source[index + 1] === '=') {
      tokens.push({ text: '!=', upper: '!=', from: start, to: index + 2, kind: 'symbol' });
      index += 2;
      continue;
    }

    if (char === '>' || char === '<') {
      if (source[index + 1] === '=') {
        tokens.push({ text: `${char}=`, upper: `${char}=`, from: start, to: index + 2, kind: 'symbol' });
        index += 2;
      } else {
        tokens.push({ text: char, upper: char, from: start, to: index + 1, kind: 'symbol' });
        index += 1;
      }
      continue;
    }

    if ('=,*'.includes(char)) {
      tokens.push({ text: char, upper: char, from: start, to: index + 1, kind: 'symbol' });
      index += 1;
      continue;
    }

    return {
      tokens,
      error: `Unexpected character "${char}".`,
      span: { from: start, to: start + 1 },
    };
  }

  return { tokens };
}

function parseQuery(tokens: SqlToken[], tables: SqlTable[]): { query?: SqlQuery; error?: string; span?: TokenSpan } {
  let index = 0;
  const token = (): SqlToken | undefined => tokens[index];
  const spanBetween = (first: SqlToken, last: SqlToken): TokenSpan => ({
    from: first.from,
    to: last.to,
  });

  const first = token();
  if (!first || first.upper !== 'SELECT') {
    return {
      error: 'Queries start with SELECT.',
      span: first ? { from: first.from, to: first.to } : undefined,
    };
  }
  index += 1;

  let columns: string[] | 'all' = 'all';
  let selectSpan: TokenSpan = { from: first.from, to: first.to };
  const firstColumn = token();
  if (!firstColumn) return { error: 'SELECT needs a column list.', span: selectSpan };
  if (firstColumn.text === '*') {
    columns = 'all';
    selectSpan = spanBetween(first, firstColumn);
    index += 1;
  } else {
    const list: string[] = [];
    let last = firstColumn;
    while (true) {
      const current = token();
      if (!current || current.kind !== 'word') {
        return {
          error: 'Expected a column name in SELECT.',
          span: current ? { from: current.from, to: current.to } : selectSpan,
        };
      }
      list.push(current.text.toLowerCase());
      last = current;
      index += 1;
      if (token()?.text === ',') {
        index += 1;
        continue;
      }
      break;
    }
    columns = list;
    selectSpan = spanBetween(first, last);
  }

  const fromToken = token();
  if (!fromToken || fromToken.upper !== 'FROM') {
    return {
      error: 'Expected FROM after the column list.',
      span: fromToken ? { from: fromToken.from, to: fromToken.to } : selectSpan,
    };
  }
  index += 1;
  const tableToken = token();
  if (!tableToken || tableToken.kind !== 'word') {
    return {
      error: 'Expected a table name after FROM.',
      span: { from: fromToken.from, to: fromToken.to },
    };
  }
  index += 1;
  const table = tableToken.text.toLowerCase();
  const tableData = tables.find((item) => item.name === table);
  if (!tableData) {
    return {
      error: `Unknown table ${table}. Use users or orders.`,
      span: { from: tableToken.from, to: tableToken.to },
    };
  }
  const fromSpan = spanBetween(fromToken, tableToken);

  if (columns !== 'all') {
    for (const column of columns) {
      if (!tableData.columns.includes(column)) {
        return {
          error: `${table} has no column ${column}.`,
          span: selectSpan,
        };
      }
    }
  }

  let where: SqlQuery['where'];
  const whereToken = tokens[index];
  if (whereToken?.upper === 'WHERE') {
    const columnToken = tokens[index + 1];
    const opToken = tokens[index + 2];
    const valueToken = tokens[index + 3];
    if (
      !columnToken ||
      columnToken.kind !== 'word' ||
      !opToken ||
      !['=', '!=', '>', '<', '>=', '<='].includes(opToken.text) ||
      !valueToken ||
      (valueToken.kind !== 'number' && valueToken.kind !== 'string' && valueToken.kind !== 'word')
    ) {
      return {
        error: 'WHERE looks like: WHERE active = 1',
        span: { from: whereToken.from, to: valueToken?.to ?? whereToken.to },
      };
    }
    if (!tableData.columns.includes(columnToken.text.toLowerCase())) {
      return {
        error: `${table} has no column ${columnToken.text}.`,
        span: { from: columnToken.from, to: columnToken.to },
      };
    }
    const value: SqlValue =
      valueToken.kind === 'number' ? Number(valueToken.text) : valueToken.text;
    where = {
      column: columnToken.text.toLowerCase(),
      op: opToken.text,
      value,
      span: { from: whereToken.from, to: valueToken.to },
    };
    index += 4;
  }

  let order: SqlQuery['order'];
  const orderToken = tokens[index];
  if (orderToken?.upper === 'ORDER') {
    const byToken = tokens[index + 1];
    const columnToken = tokens[index + 2];
    if (!byToken || byToken.upper !== 'BY' || !columnToken || columnToken.kind !== 'word') {
      return {
        error: 'ORDER BY looks like: ORDER BY total DESC',
        span: { from: orderToken.from, to: columnToken?.to ?? orderToken.to },
      };
    }
    if (!tableData.columns.includes(columnToken.text.toLowerCase())) {
      return {
        error: `${table} has no column ${columnToken.text}.`,
        span: { from: columnToken.from, to: columnToken.to },
      };
    }
    index += 3;
    let direction: 'ASC' | 'DESC' = 'ASC';
    const directionToken = tokens[index];
    if (directionToken?.upper === 'ASC' || directionToken?.upper === 'DESC') {
      direction = directionToken.upper;
      index += 1;
    }
    order = {
      column: columnToken.text.toLowerCase(),
      direction,
      span: {
        from: orderToken.from,
        to:
          directionToken && (directionToken.upper === 'ASC' || directionToken.upper === 'DESC')
            ? directionToken.to
            : columnToken.to,
      },
    };
  }

  let limit: SqlQuery['limit'];
  const limitToken = tokens[index];
  if (limitToken?.upper === 'LIMIT') {
    const numberToken = tokens[index + 1];
    if (!numberToken || numberToken.kind !== 'number') {
      return {
        error: 'LIMIT needs a number.',
        span: { from: limitToken.from, to: numberToken?.to ?? limitToken.to },
      };
    }
    limit = {
      value: Number(numberToken.text),
      span: { from: limitToken.from, to: numberToken.to },
    };
    index += 2;
  }

  const extra = token();
  if (extra) {
    return {
      error: `Unexpected ${extra.text} after the query.`,
      span: { from: extra.from, to: extra.to },
    };
  }

  return {
    query: {
      table,
      columns,
      where,
      order,
      limit,
      fromSpan,
      selectSpan,
    },
  };
}

function compareValues(a: SqlValue, b: SqlValue): number {
  const an = typeof a === 'number' ? a : Number(a);
  const bn = typeof b === 'number' ? b : Number(b);
  if (!Number.isNaN(an) && !Number.isNaN(bn)) return an - bn;
  return String(a).localeCompare(String(b));
}

function testCondition(value: SqlValue, op: string, expected: SqlValue): boolean {
  if (op === '=') return String(value) === String(expected) || value === expected;
  if (op === '!=') return !testCondition(value, '=', expected);
  const comparison = compareValues(value, expected);
  if (op === '>') return comparison > 0;
  if (op === '<') return comparison < 0;
  if (op === '>=') return comparison >= 0;
  return comparison <= 0;
}

function cloneTables(tables: SqlTable[]): SqlTable[] {
  return tables.map((table) => ({
    name: table.name,
    columns: [...table.columns],
    rows: table.rows.map((row) => ({ ...row })),
  }));
}

export function compileMiniSqlTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<MiniSqlMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const tables = cloneTables(SAMPLE_TABLES);
  const initialTable = tables[0];
  const initialRows: SqlRowView[] = initialTable.rows.map((row, index) => ({
    id: index,
    values: { ...row },
    status: 'kept',
  }));

  const initialState: MiniSqlMachineState = {
    tables,
    activeTable: initialTable.name,
    allColumns: [...initialTable.columns],
    selectedColumns: [...initialTable.columns],
    rows: initialRows,
    phase: 'idle',
    query: code.trim(),
    activeRowId: null,
    limit: null,
    lastAction: null,
  };

  const tokenized = tokenize(code);
  if (tokenized.error) {
    return [
      {
        stepIndex: 0,
        activeSpan: tokenized.span ?? null,
        narration: `I can't run this query: ${tokenized.error}`,
        output: '',
        machineState: initialState,
        isHalted: true,
        error: tokenized.error,
      },
    ];
  }

  const parsed = parseQuery(tokenized.tokens, tables);
  if (parsed.error || !parsed.query) {
    return [
      {
        stepIndex: 0,
        activeSpan: parsed.span ?? null,
        narration: `I can't run this query: ${parsed.error ?? 'unknown parse error'}`,
        output: '',
        machineState: initialState,
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  const query = parsed.query;
  const table = tables.find((item) => item.name === query.table) as SqlTable;
  const selectedColumns = query.columns === 'all' ? [...table.columns] : [...query.columns];

  let activeTable = initialTable.name;
  let allColumns = [...initialTable.columns];
  let selected = [...initialTable.columns];
  let rows: SqlRowView[] = initialRows;
  let phase: SqlPhase = 'idle';
  let activeRowId: number | null = null;
  let activeLimit: number | null = null;
  let lastAction: SqlAction | null = null;
  let output = '';
  let executed = 0;

  const snapshot = (): MiniSqlMachineState => ({
    tables: cloneTables(tables),
    activeTable,
    allColumns: [...allColumns],
    selectedColumns: [...selected],
    rows: rows.map((row) => ({ ...row, values: { ...row.values } })),
    phase,
    query: code.trim(),
    activeRowId,
    limit: activeLimit,
    lastAction,
  });

  const steps: ExecutionStep<MiniSqlMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'Both sample tables are in memory. Run the query to watch it load a table, filter rows, sort, project columns, and apply a limit.',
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

  phase = 'load';
  activeTable = table.name;
  allColumns = [...table.columns];
  selected = [...table.columns];
  rows = table.rows.map((row, index) => ({ id: index, values: { ...row }, status: 'kept' }));
  lastAction = {
    id: executed,
    label: 'Load Table',
    detail: `Loaded ${table.name} with ${rows.length} rows.`,
  };
  pushStep(query.fromSpan, `1. Load ${table.name} (${rows.length} rows) into the working set.`);

  phase = 'filter';
  const passedIds: number[] = [];
  if (query.where) {
    for (const row of rows) {
      activeRowId = row.id;
      const passed = testCondition(row.values[query.where.column], query.where.op, query.where.value);
      row.status = passed ? 'pass' : 'fail';
      if (passed) passedIds.push(row.id);
      lastAction = {
        id: executed,
        label: passed ? 'Row passes' : 'Row rejected',
        detail: `${query.where.column} = ${String(row.values[query.where.column])} compared with ${String(query.where.value)}.`,
      };
      pushStep(
        query.where.span,
        `2. Filter row ${row.id}: ${query.where.column} ${query.where.op} ${String(query.where.value)} is ${passed ? 'true' : 'false'}.`,
      );
    }
  } else {
    for (const row of rows) {
      row.status = 'pass';
      passedIds.push(row.id);
    }
    lastAction = { id: executed, label: 'No WHERE', detail: 'Every row moves on.' };
    pushStep(query.selectSpan, '2. There is no WHERE clause, so every row moves on.');
  }
  activeRowId = null;

  rows = rows
    .filter((row) => passedIds.includes(row.id))
    .map((row) => ({ ...row, status: 'kept' as const }));

  phase = 'sort';
  if (query.order) {
    rows.sort((left, right) => {
      const comparison = compareValues(
        left.values[query.order!.column],
        right.values[query.order!.column],
      );
      return query.order!.direction === 'DESC' ? -comparison : comparison;
    });
    lastAction = {
      id: executed,
      label: 'Sort',
      detail: `Sorted by ${query.order.column} ${query.order.direction}.`,
    };
    pushStep(
      query.order.span,
      `3. Sort by ${query.order.column} ${query.order.direction} (${rows.length} rows).`,
    );
  } else {
    lastAction = { id: executed, label: 'No ORDER BY', detail: 'Row order stays as it was.' };
    pushStep(query.selectSpan, '3. There is no ORDER BY clause, so the row order stays put.');
  }

  phase = 'project';
  selected = selectedColumns;
  lastAction = {
    id: executed,
    label: 'Project',
    detail: `Keep ${selected.join(', ')}.`,
  };
  pushStep(
    query.selectSpan,
    `4. Project the columns ${selected.join(', ')}. Everything else is hidden.`,
  );

  if (query.limit) {
    phase = 'limit';
    activeLimit = query.limit.value;
    rows = rows.map((row, index) => ({
      ...row,
      status: index < query.limit!.value ? 'kept' : 'limited',
    }));
    lastAction = {
      id: executed,
      label: 'Limit',
      detail: `Keep the first ${query.limit.value} rows.`,
    };
    pushStep(query.limit.span, `5. LIMIT keeps the first ${query.limit.value} rows.`);
  } else {
    activeLimit = null;
  }

  phase = 'done';
  const finalRows = rows.filter((row) => row.status !== 'limited');
  const lines = [
    selected.join(' | '),
    ...finalRows.map((row) => selected.map((column) => String(row.values[column])).join(' | ')),
  ];
  output += `${lines.join('\n')}\n`;
  lastAction = {
    id: executed,
    label: 'Done',
    detail: `${finalRows.length} rows returned.`,
  };
  pushStep(null, `Done. ${finalRows.length} row${finalRows.length === 1 ? '' : 's'} returned.`, {
    isHalted: true,
  });

  if (executed > limit) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true, error: message });
  }

  return steps;
}
