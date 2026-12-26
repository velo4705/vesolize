import { Cpu, MemoryStick } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { GpuMachineState } from './interpreter';

interface GpuStageProps {
  state: GpuMachineState;
  output: string;
}

export function GpuStage({ state }: GpuStageProps) {
  const activeLanes = state.lanes.filter((lane) => lane.exec).length;

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.activeInstruction ?? 'Warp idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
        <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">pc {state.pc}</span>
      </div>

      <div className="grid grid-cols-3 gap-px border border-line bg-line">
        {[
          ['active lanes', `${activeLanes} / 8`],
          ['divergence', `${state.divergenceDepth}`],
          ['memory words', `${state.memory.length}`],
        ].map(([label, value]) => (
          <div key={label} className="bg-panel px-2.5 py-2">
            <div className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">{label}</div>
            <div className="mt-0.5 font-mono text-[12px] min-[1700px]:text-[14px] text-ink">{value}</div>
          </div>
        ))}
      </div>

      <section className="flex min-h-[260px] flex-1 flex-col border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <Cpu className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Warp lanes</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            8 lanes, one instruction stream
          </span>
        </div>

        <div className="mt-2 grid min-h-0 flex-1 grid-cols-8 gap-1">
          {state.lanes.map((lane) => (
            <div
              key={lane.lane}
              className={cn(
                'flex min-h-0 min-w-0 flex-col border px-1 py-1.5',
                lane.exec
                  ? 'border-moss bg-moss/5 text-ink'
                  : 'border-line bg-panel text-ink-faint',
              )}
            >
              <div className="flex items-center justify-between gap-0.5 border-b border-line pb-1">
                <span className="truncate text-[8px]">L{lane.lane}</span>
                <span className="text-[8px]">T{lane.tid}</span>
              </div>

              <div className="mt-1 space-y-0.5 font-mono text-[8px]">
                <div className="flex justify-between gap-0.5">
                  <span className="text-ink-faint">R0</span>
                  <span className="truncate text-[12px] min-[1700px]:text-[14px] text-ink" title={`${lane.r0}`}>
                    {lane.r0}
                  </span>
                </div>
                <div className="flex justify-between gap-0.5">
                  <span className="text-ink-faint">R1</span>
                  <span className="truncate text-[12px] min-[1700px]:text-[14px] text-ink" title={`${lane.r1}`}>
                    {lane.r1}
                  </span>
                </div>
              </div>

              <div className="mt-auto flex justify-center pt-1">
                <span
                  className={cn(
                    'inline-flex h-4 w-4 items-center justify-center border text-[8px]',
                    lane.exec
                      ? 'border-moss bg-moss text-panel'
                      : 'border-line bg-paper text-ink-faint',
                  )}
                  title={lane.exec ? 'active' : 'masked'}
                >
                  {lane.exec ? '1' : '0'}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 border-t border-line pt-1.5 text-[11px] min-[1700px]:text-[13px] text-ink-faint">
          <span>exec 1 = active</span>
          <span>exec 0 = masked by divergence</span>
        </div>
      </section>

      <section className="border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <MemoryStick className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Global memory</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">{state.memory.length} words</span>
        </div>

        <div className="mt-1.5 flex min-h-10 flex-wrap gap-1">
          {state.memory.length === 0 ? (
            <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">No stores yet.</span>
          ) : (
            state.memory.map((entry) => (
              <span
                key={entry.address}
                className="border border-line bg-paper px-1.5 py-0.5 font-mono text-[9px] text-ink-soft"
              >
                [{entry.address}] = {entry.value}
              </span>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
