import { Database } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { MiniSqlMachineState, SqlPhase, RowStatus } from './interpreter';

interface MiniSqlStageProps {
  state: MiniSqlMachineState;
  output: string;
}

const PHASES: Array<{ id: SqlPhase; label: string; number: number }> = [
  { id: 'load', label: 'Load', number: 1 },
  { id: 'filter', label: 'Filter', number: 2 },
  { id: 'sort', label: 'Sort', number: 3 },
  { id: 'project', label: 'Project', number: 4 },
  { id: 'limit', label: 'Limit', number: 5 },
];

function phaseIndex(phase: SqlPhase): number {
  if (phase === 'idle') return 0;
  if (phase === 'done') return 6;
  return PHASES.findIndex((item) => item.id === phase) + 1;
}

function rowClass(status: RowStatus, active: boolean): string {
  return cn(
    'border-b border-line last:border-b-0',
    active && 'outline outline-1 outline-signal',
    status === 'fail'
      ? 'bg-signal-soft/60 text-signal'
      : status === 'pass'
        ? 'bg-moss/10'
        : '',
  );
}

export function MiniSqlStage({ state }: MiniSqlStageProps) {
  const currentPhase = phaseIndex(state.phase);
  const projecting = state.phase === 'project' || state.phase === 'done';
  const table = state.tables.find((item) => item.name === state.activeTable);

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction?.label ?? 'SQL workspace idle'}
        </span>
        <p className="min-w-0 flex-1 truncate font-mono text-[10px] text-ink-soft">
          {state.query || 'SELECT * FROM users'}
        </p>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {state.tables.map((item) => {
          const active = item.name === state.activeTable;
          return (
            <div
              key={item.name}
              className={cn(
                'border bg-panel px-2.5 py-2',
                active ? 'border-signal' : 'border-line',
              )}
            >
              <div className="flex items-center gap-2">
                <Database className={cn('h-3 w-3', active ? 'text-signal' : 'text-ink-faint')} />
                <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">{item.name}</span>
                <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
                  {item.rows.length} rows
                </span>
              </div>
              <div className="mt-1 truncate font-mono text-[9px] text-ink-faint">
                {item.columns.join(', ')}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-1">
        {PHASES.map((phase) => {
          const index = phase.number;
          const active = currentPhase === index;
          const complete = currentPhase > index;
          const skipped = phase.id === 'limit' && state.phase === 'done' && state.limit === null;
          return (
            <span
              key={phase.id}
              className={cn(
                'border px-1.5 py-0.5 font-mono text-[9px]',
                active
                  ? 'border-signal bg-signal-soft text-signal'
                  : complete && !skipped
                    ? 'border-line bg-paper text-ink-soft'
                    : 'border-line bg-panel text-ink-faint',
              )}
            >
              {phase.number} {phase.label}
            </span>
          );
        })}
        {state.limit !== null && (
          <span className="ml-auto text-[11px] min-[1700px]:text-[13px] text-ink-faint">limit {state.limit}</span>
        )}
      </div>

      <section className="flex min-h-[220px] flex-1 flex-col border border-line bg-panel">
        <div className="flex items-center gap-2 border-b border-line px-2.5 py-1.5">
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Working table</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            {table?.name ?? state.activeTable}, {state.rows.length} visible
          </span>
        </div>

        <div className="min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-[13px] min-[1700px]:text-[15px]">
            <thead className="sticky top-0 z-10 bg-panel">
              <tr>
                {state.allColumns.map((column) => {
                  const dimmed = projecting && !state.selectedColumns.includes(column);
                  return (
                    <th
                      key={column}
                      className={cn(
                        'border-b border-line px-2 py-1.5 font-mono text-[10px] font-medium',
                        dimmed ? 'text-ink-faint' : 'text-ink-soft',
                      )}
                    >
                      {column}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody
              key={
                state.phase === 'sort'
                  ? `sort-${state.rows.map((row) => row.id).join('-')}`
                  : 'rows'
              }
            >
              {state.rows.map((row) => (
                <tr
                  key={row.id}
                  className={cn(
                    rowClass(row.status, state.activeRowId === row.id),
                    state.phase === 'sort' && 'animate-cell-pop',
                  )}
                >
                  {state.allColumns.map((column) => {
                    const dimmed = projecting && !state.selectedColumns.includes(column);
                    return (
                      <td
                        key={column}
                        className={cn(
                          'border-b border-line px-2 py-1.5 font-mono tabular-nums',
                          dimmed || row.status === 'limited' ? 'text-ink-faint' : 'text-ink',
                        )}
                      >
                        {String(row.values[column] ?? '')}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
