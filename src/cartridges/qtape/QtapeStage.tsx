import { Atom } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { QtapeMachineState } from './interpreter';

interface QtapeStageProps {
  state: QtapeMachineState;
  output: string;
}

export function QtapeStage({ state }: QtapeStageProps) {
  const groupSizes = new Map(state.groups.map((group) => [group.id, group.cells.length]));
  const superposed = state.cells.filter((cell) => cell.state === 'super').length;

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction?.detail ?? 'Quantum tape idle'}
        </span>
        <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">pointer {state.pointer}</span>
      </div>

      <div className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
        {[
          ['pointer', `${state.pointer}`],
          ['superposed', `${superposed}`],
          ['groups', `${state.groups.length}`],
          ['last measure', state.lastMeasurement === null ? '-' : `${state.lastMeasurement}`],
        ].map(([label, value]) => (
          <div key={label} className="bg-panel px-2.5 py-2">
            <div className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">{label}</div>
            <div className="mt-0.5 font-mono text-[12px] min-[1700px]:text-[14px] text-ink">{value}</div>
          </div>
        ))}
      </div>

      <section className="flex min-h-[250px] flex-1 flex-col border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <Atom className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Quantum tape</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">|0⟩ + |1⟩</span>
        </div>

        <div className="mt-2 flex min-h-0 flex-1 gap-1">
          {state.cells.map((cell) => {
            const active = state.pointer === cell.index;
            const entangled = cell.groupId !== null && (groupSizes.get(cell.groupId) ?? 0) > 1;
            return (
              <div key={cell.index} className="flex min-w-0 flex-1 flex-col">
                <div className="flex h-4 items-center justify-center">
                  {active && (
                    <span className="border border-signal bg-signal px-1 text-[7px] leading-none text-panel">
                      IP
                    </span>
                  )}
                </div>
                <div
                  className={cn(
                    'relative flex min-h-0 flex-1 flex-col items-center justify-center border px-1 py-2',
                    active
                      ? 'border-signal'
                      : entangled
                        ? 'border-moss'
                        : 'border-line',
                    cell.state === 'super'
                      ? 'bg-paper'
                      : cell.state === '1'
                        ? 'bg-ink text-panel'
                        : 'bg-paper text-ink',
                  )}
                  title={`cell ${cell.index}`}
                >
                  <span className="absolute left-1 top-1 text-[7px] opacity-60">
                    {cell.index}
                  </span>
                  {cell.state === 'super' ? (
                    <div className="flex w-full flex-1 flex-col overflow-hidden border border-line">
                      <div className="flex flex-1 animate-pulse items-center justify-center bg-blueprint/20 text-[8px] text-blueprint">
                        |0⟩
                      </div>
                      <div className="flex flex-1 animate-pulse items-center justify-center bg-moss/20 text-[8px] text-moss">
                        |1⟩
                      </div>
                    </div>
                  ) : (
                    <span className="font-mono text-2xl font-semibold">{cell.state}</span>
                  )}
                  {cell.groupId !== null && (
                    <span className="absolute bottom-1 text-[7px] text-moss">
                      G{cell.groupId}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid gap-2.5 md:grid-cols-2">
        <section className="border border-line bg-panel p-2.5">
          <div className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Entanglement groups</div>
          <div className="mt-1 flex flex-wrap gap-1">
            {state.groups.length === 0 ? (
              <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">No entangled groups.</span>
            ) : (
              state.groups.map((group) => (
                <span
                  key={group.id}
                  className="border border-moss bg-moss/10 px-1.5 py-0.5 text-[11px] min-[1700px]:text-[13px] text-moss"
                >
                  G{group.id}: {group.cells.map((cell) => `#${cell}`).join(' to ')}
                </span>
              ))
            )}
          </div>
        </section>

        <section className="border border-line bg-panel p-2.5">
          <div className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Gates</div>
          <div className="mt-1 flex flex-wrap gap-1 text-[11px] min-[1700px]:text-[13px] text-ink-soft">
            {[
              ['> <', 'move'],
              ['X', 'flip'],
              ['H', 'hadamard'],
              ['CNOT', 'entangle right'],
              ['M', 'measure'],
            ].map(([gate, label]) => (
              <span key={gate} className="border border-line bg-paper px-1.5 py-0.5">
                <span className="font-mono">{gate}</span> {label}
              </span>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
