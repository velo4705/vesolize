import { ArrowRight, Cpu, MemoryStick } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { RiscvMachineState } from './interpreter';

interface RiscvStageProps {
  state: RiscvMachineState;
  output: string;
}

const PIPELINE = ['IF', 'ID', 'EX', 'MEM', 'WB'];
const GROUP_ORDER = ['Constants', 'Arguments', 'Temporaries', 'Stack/Return', 'Other'] as const;

function hex(value: number): string {
  return `0x${(value >>> 0).toString(16).toUpperCase().padStart(8, '0')}`;
}

export function RiscvStage({ state }: RiscvStageProps) {
  const groups = GROUP_ORDER.map((group) => ({
    group,
    registers: state.registers.filter(
      (register) =>
        register.group === group &&
        (group !== 'Other' || register.value !== 0),
    ),
  })).filter((group) => group.registers.length > 0);

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction?.label ?? 'RV32I core idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
        <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">pc {state.pc}</span>
      </div>

      <section className="border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <Cpu className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">5-stage pipeline</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">IF to WB</span>
        </div>
        <div className="mt-2 flex items-center gap-1 overflow-x-auto pb-1">
          {PIPELINE.map((stage, index) => {
            const active = state.activeStages.includes(stage);
            return (
              <div key={stage} className="flex shrink-0 items-center gap-1">
                <div
                  className={cn(
                    'flex h-8 w-12 items-center justify-center border font-mono text-[10px]',
                    active
                      ? 'border-signal bg-signal-soft text-signal'
                      : 'border-line bg-paper text-ink-faint',
                  )}
                >
                  {stage}
                </div>
                {index < PIPELINE.length - 1 && (
                  <ArrowRight className="h-3 w-3 text-ink-faint" />
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section data-stage-primary="true" className="border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Register file</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">ABI names</span>
        </div>

        <div className="mt-2 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {groups.map(({ group, registers }) => (
            <div key={group} className="border border-line bg-paper p-1.5">
              <div className="flex items-center justify-between border-b border-line pb-1 text-[11px] min-[1700px]:text-[13px] text-ink-faint">
                <span>{group}</span>
                <span>{registers.length}</span>
              </div>
              <div className="mt-1 space-y-1">
                {registers.map((register) => (
                  <div key={register.index} className="flex items-baseline gap-1.5 text-[12px] min-[1700px]:text-[14px]">
                    <span className="w-8 shrink-0 text-ink-soft">{register.abi}</span>
                    <span className="w-6 shrink-0 text-[8px] text-ink-faint">
                      x{register.index}
                    </span>
                    <span className="ml-auto font-mono text-ink">{register.value | 0}</span>
                    <span className="hidden font-mono text-[8px] text-ink-faint sm:inline">
                      {hex(register.value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section data-stage-secondary="true" className="flex min-h-[150px] flex-1 flex-col border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <MemoryStick className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Data memory</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            {state.memory.length} words
          </span>
        </div>

        <div className="mt-1.5 min-h-0 flex-1 overflow-auto border border-line">
          {state.memory.length === 0 ? (
            <div className="flex h-full min-h-[90px] items-center justify-center text-[13px] min-[1700px]:text-[15px] text-ink-faint">
              No words stored yet. Try sw.
            </div>
          ) : (
            <table className="w-full border-collapse text-left">
              <thead className="sticky top-0 bg-paper">
                <tr>
                  <th className="border-b border-line px-2 py-1 text-[11px] min-[1700px]:text-[13px] font-medium text-ink-faint">
                    address
                  </th>
                  <th className="border-b border-line px-2 py-1 text-[11px] min-[1700px]:text-[13px] font-medium text-ink-faint">
                    signed
                  </th>
                  <th className="border-b border-line px-2 py-1 text-[11px] min-[1700px]:text-[13px] font-medium text-ink-faint">
                    hex
                  </th>
                </tr>
              </thead>
              <tbody>
                {state.memory.map((entry) => (
                  <tr key={entry.address} className="border-b border-line last:border-b-0">
                    <td className="px-2 py-1 font-mono text-[10px] text-ink-soft">
                      0x{entry.address.toString(16).toUpperCase().padStart(4, '0')}
                    </td>
                    <td className="px-2 py-1 font-mono text-[10px] text-ink">
                      {entry.value | 0}
                    </td>
                    <td className="px-2 py-1 font-mono text-[9px] text-ink-faint">
                      {hex(entry.value)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}
