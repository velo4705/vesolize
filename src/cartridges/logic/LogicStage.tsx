import { Activity, Cpu } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { LogicGateType, LogicMachineState } from './interpreter';

interface LogicStageProps {
  state: LogicMachineState;
  output: string;
}

const GATE_SYMBOL: Record<LogicGateType, string> = {
  AND: '&',
  OR: '≥1',
  XOR: '=1',
  NOT: '!',
  DFF: 'DFF',
};

function valueChip(value: number, small = false): string {
  return cn(
    'inline-flex items-center justify-center border font-mono',
    small ? 'h-4 min-w-4 px-1 text-[11px] min-[1700px]:text-[13px]' : 'h-6 min-w-6 px-1.5 text-[13px] min-[1700px]:text-[15px]',
    value === 1
      ? 'border-moss bg-moss text-panel'
      : 'border-line bg-paper text-ink-faint',
  );
}

export function LogicStage({ state }: LogicStageProps) {
  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction ? `Last action: ${state.lastAction.label}` : 'Circuit idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
        <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">
          cycle {state.cycle} / {state.totalCycles}
        </span>
      </div>

      <section className="border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Input switches</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">{state.inputs.length}</span>
        </div>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {state.inputs.length === 0 ? (
            <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">No input switches.</span>
          ) : (
            state.inputs.map((input) => {
              const value = state.signals.find((signal) => signal.name === input.name)?.value ?? 0;
              return (
                <div
                  key={input.name}
                  className="flex items-center gap-1.5 border border-line bg-paper px-1.5 py-1"
                >
                  <span className="text-[12px] min-[1700px]:text-[14px] text-ink-soft">{input.name}</span>
                  <span className={valueChip(value, true)}>{value}</span>
                  <span className="font-mono text-[9px] text-ink-faint">
                    {input.values.join('')}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </section>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <section className="flex min-h-[200px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <Cpu className="h-3.5 w-3.5 text-ink-faint" />
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Gate board</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">{state.gates.length} gates</span>
          </div>

          <div className="mt-2 grid min-h-0 flex-1 auto-rows-min grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2">
            {state.gates.length === 0 ? (
              <div className="col-span-full flex items-center justify-center border border-dashed border-line px-3 py-5 text-[13px] min-[1700px]:text-[15px] text-ink-faint">
                No gates yet.
              </div>
            ) : (
              state.gates.map((gate) => {
                const active = state.activeGate === gate.name;
                const value = state.signals.find((signal) => signal.name === gate.name)?.value ?? 0;
                return (
                  <div
                    key={gate.name}
                    className={cn(
                      'flex items-center gap-2 border px-2 py-2',
                      active
                        ? 'border-signal bg-signal-soft text-signal'
                        : gate.type === 'DFF'
                          ? 'border-blueprint/60 bg-paper text-ink-soft'
                          : 'border-line bg-paper text-ink-soft',
                    )}
                  >
                    <div className="flex h-8 w-10 shrink-0 items-center justify-center border border-current font-mono text-[10px]">
                      {GATE_SYMBOL[gate.type]}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1">
                        <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">{gate.name}</span>
                        <span className="text-[11px] min-[1700px]:text-[13px] text-ink-faint">{gate.type}</span>
                      </div>
                      <div className="truncate font-mono text-[9px] text-ink-faint">
                        {gate.operands.join(', ')}
                      </div>
                    </div>
                    <span className={valueChip(value)}>{value}</span>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <section className="flex min-h-[180px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Wires</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">1 hot, 0 cold</span>
          </div>

          <div className="mt-1.5 min-h-0 flex-1 space-y-1 overflow-y-auto pr-1">
            {state.signals.map((signal) => (
              <div key={signal.name} className="flex items-center gap-2">
                <span className="w-14 shrink-0 truncate font-mono text-[10px] text-ink-soft">
                  {signal.name}
                </span>
                <div className="flex flex-1 items-center gap-1">
                  <div
                    className={cn(
                      'h-px flex-1',
                      signal.value === 1 ? 'bg-moss' : 'bg-line-strong',
                    )}
                  />
                  <span className={valueChip(signal.value, true)}>{signal.value}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="flex min-h-[100px] flex-col border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <Activity className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Waveform</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            {state.waveform[0]?.values.length ?? 0} recorded cycles
          </span>
        </div>

        <div className="mt-1.5 min-h-0 flex-1 space-y-1 overflow-auto">
          {state.waveform.map((row) => (
            <div key={row.name} className="flex items-center gap-2">
              <span className="w-14 shrink-0 truncate font-mono text-[9px] text-ink-faint">
                {row.name}
              </span>
              <div className="flex gap-0.5">
                {Array.from({ length: state.totalCycles }, (_, index) => {
                  const value = row.values[index];
                  return (
                    <span
                      key={index}
                      className={cn(
                        'h-4 w-5 border',
                        value === undefined
                          ? 'border-line bg-panel'
                          : value === 1
                            ? 'border-moss bg-moss'
                            : 'border-line bg-line',
                      )}
                      title={`${row.name}, cycle ${index + 1}: ${value ?? 'not run'}`}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
