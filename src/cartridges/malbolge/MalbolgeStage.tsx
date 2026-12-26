import { Binary, Cpu } from 'lucide-react';
import { cn } from '../../utils/cn';
import {
  CRAZY_TABLE,
  toTernary,
  type MalbolgeMachineState,
} from './interpreter';

interface MalbolgeStageProps {
  state: MalbolgeMachineState;
  output: string;
}

function tritsOf(value: number): number[] {
  return toTernary(value)
    .split('')
    .map((trit) => Number(trit));
}

export function MalbolgeStage({ state }: MalbolgeStageProps) {
  const registers = [
    { name: 'A', value: state.a, tone: 'text-signal' },
    { name: 'C', value: state.c, tone: 'text-blueprint' },
    { name: 'D', value: state.d, tone: 'text-moss' },
  ];
  const crzATrits = state.crz ? tritsOf(state.crz.a) : [];
  const crzDTrits = state.crz ? tritsOf(state.crz.d) : [];
  const crzRTrits = state.crz ? tritsOf(state.crz.result) : [];

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction ? `Last op: ${state.lastAction.label}` : 'Malbolge machine idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
      </div>

      <div className="grid gap-px border border-line bg-line sm:grid-cols-3">
        {registers.map((register) => (
          <div key={register.name} className="bg-panel px-2.5 py-2">
            <div className="flex items-center gap-2">
              <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">{register.name}</span>
              <span className={cn('font-mono text-lg font-semibold', register.tone)}>
                {register.value}
              </span>
            </div>
            <div className="mt-0.5 text-[11px] min-[1700px]:text-[13px] text-ink-faint">
              {toTernary(register.value)}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border border-line bg-paper px-2.5 py-1.5 text-[12px] min-[1700px]:text-[14px] text-ink-soft">
        <span>decoded instruction {state.instruction}</span>
        <span className="text-signal">{state.opcode}</span>
        <span>mem[D] = {state.dataCell}</span>
        <span className="ml-auto">
          input {state.inputIndex} / {state.inputLength}
        </span>
      </div>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-[minmax(0,1fr)_230px]">
        <section className="flex min-h-[220px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <Cpu className="h-3.5 w-3.5 text-ink-faint" />
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Self-mutating memory</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">window around C</span>
          </div>

          <div className="mt-2 flex min-h-0 flex-1 flex-col">
            <div
              className="grid flex-1 gap-px border border-line bg-line"
              style={{ gridTemplateColumns: `repeat(${state.memory.length}, minmax(0, 1fr))` }}
            >
              {state.memory.map((cell) => {
                const isC = cell.address === state.c;
                const mutated = cell.address === state.lastMutation?.address;
                return (
                  <div
                    key={cell.address}
                    className={cn(
                      'flex min-w-0 flex-col items-center justify-between px-0.5 py-1',
                      isC
                        ? 'bg-signal text-panel'
                        : mutated
                          ? 'bg-ochre/15 text-ochre'
                          : 'bg-paper text-ink-soft',
                    )}
                    title={`address ${cell.address}: ${cell.value}`}
                  >
                    <span
                      className={cn(
                        'w-full truncate text-center text-[7px]',
                        isC ? 'text-panel' : 'text-ink-faint',
                      )}
                    >
                      {cell.address}
                    </span>
                    <span className="font-mono text-[11px] min-[1700px]:text-[13px] tabular-nums">{cell.value}</span>
                    <span
                      className={cn(
                        'font-mono text-[10px]',
                        isC ? 'text-panel' : 'text-ink-faint',
                      )}
                    >
                      {cell.char}
                    </span>
                  </div>
                );
              })}
            </div>

            {state.lastMutation ? (
              <p className="mt-1.5 border-t border-line pt-1.5 text-[12px] min-[1700px]:text-[14px] text-ochre">
                scrambled mem[{state.lastMutation.address}]: {state.lastMutation.before} to{' '}
                {state.lastMutation.after}
              </p>
            ) : (
              <p className="mt-1.5 border-t border-line pt-1.5 text-[12px] min-[1700px]:text-[14px] text-ink-faint">
                No cell was enciphered on this step.
              </p>
            )}
          </div>
        </section>

        <section className="flex min-h-[220px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <Binary className="h-3.5 w-3.5 text-ink-faint" />
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Crazy trit table</span>
          </div>

          <div className="mt-2 grid grid-cols-4 gap-px border border-line bg-line text-center text-[12px] min-[1700px]:text-[14px]">
            <div className="bg-paper px-1 py-1 text-[8px] text-ink-faint">D \ A</div>
            {[0, 1, 2].map((aTrit) => (
              <div key={aTrit} className="bg-paper px-1 py-1 text-ink-soft">
                {aTrit}
              </div>
            ))}
            {CRAZY_TABLE.map((row, dTrit) => (
              <div key={dTrit} className="contents">
                <div className="bg-paper px-1 py-1 text-ink-soft">{dTrit}</div>
                {row.map((value, aTrit) => {
                  const inUse =
                    state.crz !== null &&
                    crzDTrits.some(
                      (trit, index) => trit === dTrit && crzATrits[index] === aTrit,
                    );
                  return (
                    <div
                      key={aTrit}
                      className={cn(
                        'px-1 py-1',
                        inUse ? 'bg-signal text-panel' : 'bg-paper text-ink-soft',
                      )}
                    >
                      {value}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="mt-2 min-h-0 flex-1 overflow-y-auto border-t border-line pt-1.5">
            {state.crz ? (
              <>
                <div className="text-[12px] min-[1700px]:text-[14px] text-ink-soft">
                  {state.crz.a} crz {state.crz.d} = {state.crz.result}
                </div>
                <div className="mt-1 grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5 font-mono text-[9px]">
                  {crzATrits.map((trit, index) => (
                    <div key={index} className="contents">
                      <span className="text-ink-faint">
                        {trit} / {crzDTrits[index]} → {crzRTrits[index]}
                      </span>
                      <span
                        className={cn(
                          'h-2 self-center',
                          index === 0 ? 'bg-signal' : 'bg-line-strong',
                        )}
                      />
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-[12px] min-[1700px]:text-[14px] leading-4 text-ink-faint">
                Run a crz instruction to highlight which trit pairs were combined.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
