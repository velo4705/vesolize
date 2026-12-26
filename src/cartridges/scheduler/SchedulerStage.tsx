import { Clock, Cpu, List } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { SchedulerMachineState } from './interpreter';

interface SchedulerStageProps {
  state: SchedulerMachineState;
  output: string;
}

const COLORS = [
  'border-signal bg-signal-soft text-signal',
  'border-moss bg-moss/10 text-moss',
  'border-blueprint bg-blueprint/10 text-blueprint',
  'border-ochre bg-ochre/10 text-ochre',
  'border-line-strong bg-board text-ink',
];
const GANTT = ['bg-signal text-panel', 'bg-moss text-panel', 'bg-blueprint text-panel', 'bg-ochre text-panel', 'bg-line-strong text-ink'];

function indexOf(id: string | null): number {
  if (!id) return -1;
  return Number(id.replace(/\D/g, '')) % COLORS.length;
}

export function SchedulerStage({ state }: SchedulerStageProps) {
  const runs: Array<{ id: string | null; length: number }> = [];
  for (const item of state.gantt) {
    const last = runs[runs.length - 1];
    if (last && last.id === item) last.length += 1;
    else runs.push({ id: item, length: 1 });
  }

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction?.detail ?? 'Scheduler idle'}
        </span>
        <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">time {state.time}</span>
        {state.avgWaiting !== null && (
          <span className="border border-moss px-1.5 py-0.5 text-[11px] min-[1700px]:text-[13px] text-moss">
            avg wait {state.avgWaiting.toFixed(2)}
          </span>
        )}
      </div>

      <div className="grid gap-2.5 md:grid-cols-2">
        <section className="border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2 text-[12px] min-[1700px]:text-[14px] text-ink-soft">
            <List className="h-3.5 w-3.5 text-ink-faint" />
            Ready queue
            <span className="ml-auto">{state.ready.length}</span>
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {state.ready.length === 0 ? (
              <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">empty</span>
            ) : (
              state.ready.map((id, index) => (
                <span
                  key={`${id}-${index}`}
                  className={cn('border px-1.5 py-0.5 font-mono text-[10px]', COLORS[indexOf(id)])}
                >
                  {id}
                </span>
              ))
            )}
          </div>
        </section>

        <section className="border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2 text-[12px] min-[1700px]:text-[14px] text-ink-soft">
            <Cpu className="h-3.5 w-3.5 text-ink-faint" />
            CPU core
            <span className="ml-auto">
              {state.algorithm === 'round-robin' ? `quantum ${state.quantumLeft}` : 'SJF'}
            </span>
          </div>
          <div className="mt-1.5 flex min-h-12 items-center justify-center border border-dashed border-line bg-paper">
            <span className="font-mono text-lg text-ink">{state.cpu ?? 'idle'}</span>
          </div>
        </section>
      </div>

      <section className="border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2 text-[12px] min-[1700px]:text-[14px] text-ink-soft">
          <Clock className="h-3.5 w-3.5 text-ink-faint" />
          Gantt timeline
          <span className="ml-auto">{state.time} ticks</span>
        </div>
        <div className="mt-1.5 flex min-h-8 overflow-hidden border border-line">
          {runs.length === 0 ? (
            <span className="px-2 py-1 text-[12px] min-[1700px]:text-[14px] text-ink-faint">no ticks yet</span>
          ) : (
            runs.map((run, index) => (
              <div
                key={`${run.id}-${index}`}
                className={cn(
                  'flex items-center justify-center border-r border-line px-1 text-[11px] min-[1700px]:text-[13px] last:border-r-0',
                  run.id === null ? 'bg-panel text-ink-faint' : GANTT[indexOf(run.id)],
                )}
                style={{ flexGrow: run.length }}
                title={`${run.id ?? 'idle'} for ${run.length} tick(s)`}
              >
                {run.id ?? '·'}
              </div>
            ))
          )}
        </div>
      </section>

      <section className="flex min-h-[160px] flex-1 flex-col border border-line bg-panel p-2.5">
        <div className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Process metrics</div>
        <div className="mt-1.5 min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-[12px] min-[1700px]:text-[14px]">
            <thead className="sticky top-0 bg-paper text-ink-faint">
              <tr>
                {['proc', 'arr', 'burst', 'left', 'state', 'done', 'wait'].map((head) => (
                  <th key={head} className="border-b border-line px-1.5 py-1 font-medium">
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {state.processes.map((process) => (
                <tr key={process.id} className="border-b border-line last:border-b-0">
                  <td className="px-1.5 py-1">
                    <span className={cn('border px-1', COLORS[indexOf(process.id)])}>
                      {process.id}
                    </span>
                  </td>
                  <td className="px-1.5 py-1 font-mono">{process.arrival}</td>
                  <td className="px-1.5 py-1 font-mono">{process.burst}</td>
                  <td className="px-1.5 py-1 font-mono">{process.remaining}</td>
                  <td className="px-1.5 py-1">{process.state}</td>
                  <td className="px-1.5 py-1 font-mono">{process.completion ?? '-'}</td>
                  <td className="px-1.5 py-1 font-mono text-moss">
                    {process.waiting ?? '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
