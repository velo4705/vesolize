import { Cpu, MemoryStick } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { SubleqMachineState } from './interpreter';

const WINDOW_SIZE = 17;

interface SubleqStageProps {
  state: SubleqMachineState;
  output: string;
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <div className="min-w-0 bg-panel px-2.5 py-2">
      <div className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">{label}</div>
      <div className={cn('mt-0.5 truncate font-mono text-[12px] min-[1700px]:text-[14px] text-ink', accent)}>{value}</div>
    </div>
  );
}

export function SubleqStage({ state }: SubleqStageProps) {
  const memoryLength = state.memory.length;
  const windowStart = Math.max(0, Math.min(state.pc - 8, memoryLength - WINDOW_SIZE));
  const cells = Array.from({ length: Math.min(WINDOW_SIZE, memoryLength) }, (_, offset) => {
    const address = windowStart + offset;
    return { address, value: state.memory[address] ?? 0 };
  });

  const operandTags = (address: number): string[] => {
    const tags: string[] = [];
    if (address === state.pc) tags.push('pc');
    if (address === state.a) tags.push('a');
    if (address === state.b) tags.push('b');
    if (address === state.c) tags.push('c');
    return tags;
  };

  const nextInstruction =
    state.pc >= 0 && state.pc + 2 < memoryLength
      ? [state.memory[state.pc], state.memory[state.pc + 1], state.memory[state.pc + 2]]
      : null;

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction ? `Last action: ${state.lastAction.kind}` : 'Machine idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
      </div>

      <div className="grid grid-cols-3 gap-px border border-line bg-line sm:grid-cols-6">
        <Stat label="PC" value={`${state.pc}`} accent="text-signal" />
        <Stat label="a" value={state.a === null ? '-' : `${state.a}`} accent="text-blueprint" />
        <Stat label="b" value={state.b === null ? '-' : `${state.b}`} accent="text-moss" />
        <Stat label="c" value={state.c === null ? '-' : `${state.c}`} accent="text-ochre" />
        <Stat
          label="result"
          value={state.result === null ? '-' : `${state.result}`}
          accent="text-signal"
        />
        <Stat
          label="input"
          value={`${state.inputIndex} / ${state.inputLength}`}
        />
      </div>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <section className="flex min-h-[220px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <MemoryStick className="h-3.5 w-3.5 text-ink-faint" />
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Memory</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
              window {windowStart} to {windowStart + cells.length - 1} of {memoryLength}
            </span>
          </div>

          <div className="mt-2 flex min-h-0 flex-1 flex-col">
            <div
              className="grid flex-1 gap-1"
              style={{
                gridTemplateColumns: 'repeat(9, minmax(0, 1fr))',
                gridAutoRows: 'minmax(68px, 1fr)',
              }}
            >
              {cells.map(({ address, value }) => {
                const tags = operandTags(address);
                const isPc = address === state.pc;
                const isA = address === state.a;
                const isB = address === state.b;
                const isC = address === state.c;
                return (
                  <div
                    key={address}
                    className={cn(
                      'flex min-h-[68px] min-w-0 flex-col items-center justify-between border px-0.5 py-1',
                      isPc
                        ? 'border-signal bg-signal-soft'
                        : isB
                          ? 'border-moss bg-moss/5'
                          : isA
                            ? 'border-blueprint bg-blueprint/5'
                            : isC
                              ? 'border-ochre bg-ochre/5'
                              : 'border-line bg-paper',
                    )}
                  >
                    <span className="w-full truncate text-center font-mono text-[8px] text-ink-faint">
                      {address}
                    </span>
                    <span
                      className={cn(
                        'font-mono text-[13px] min-[1700px]:text-[15px] font-semibold tabular-nums',
                        isPc ? 'text-signal' : value === 0 ? 'text-ink-faint' : 'text-ink',
                      )}
                    >
                      {value}
                    </span>
                    <span className="flex h-3 w-full items-center justify-center gap-0.5 overflow-hidden font-mono text-[7px]">
                      {tags.map((tag) => (
                        <span
                          key={tag}
                          className={cn(
                            tag === 'pc'
                              ? 'text-signal'
                              : tag === 'a'
                                ? 'text-blueprint'
                                : tag === 'b'
                                  ? 'text-moss'
                                  : 'text-ochre',
                          )}
                        >
                          {tag}
                        </span>
                      ))}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 border-t border-line pt-1.5 text-[11px] min-[1700px]:text-[13px] text-ink-faint">
            <span className="text-signal">pc</span>
            <span className="text-blueprint">a</span>
            <span className="text-moss">b</span>
            <span className="text-ochre">c</span>
            <span>memory holds both code and data</span>
          </div>
        </section>

        <section className="flex min-h-[180px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <Cpu className="h-3.5 w-3.5 text-ink-faint" />
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Instruction</span>
          </div>

          <div className="mt-2 flex flex-1 flex-col gap-2">
            {state.lastAction && state.a !== null && state.b !== null && state.c !== null ? (
              <>
                <div className="grid min-h-[72px] flex-1 grid-cols-3 gap-px border border-line bg-line">
                  {[
                    { label: 'a', value: state.a, className: 'text-blueprint' },
                    { label: 'b', value: state.b, className: 'text-moss' },
                    { label: 'c', value: state.c, className: 'text-ochre' },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex flex-col items-center justify-center bg-paper px-2 py-2 text-center"
                    >
                      <div className="text-[11px] min-[1700px]:text-[13px] text-ink-faint">{item.label}</div>
                      <div className={cn('font-mono text-lg tabular-nums', item.className)}>
                        {item.value}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border border-line bg-paper px-2.5 py-2 font-mono text-[10px] leading-5 text-ink-soft">
                  {state.b === -1 ? (
                    <>
                      output mem[{state.a}] as a character
                      {state.c !== null && state.c < 0 ? ', then halt' : ''}
                    </>
                  ) : state.a === -1 ? (
                    <>read input into mem[{state.b}]</>
                  ) : (
                    <>
                      mem[{state.b}] = mem[{state.b}] - mem[{state.a}]
                      {state.result !== null && (
                        <span className="text-signal"> = {state.result}</span>
                      )}
                    </>
                  )}
                </div>
              </>
            ) : nextInstruction ? (
              <>
                <p className="text-[12px] min-[1700px]:text-[14px] text-ink-soft">Next instruction at pc {state.pc}:</p>
                <div className="border border-line bg-paper px-2.5 py-2 font-mono text-sm text-ink">
                  {nextInstruction.join(' ')}
                </div>
              </>
            ) : (
              <p className="text-[13px] min-[1700px]:text-[15px] text-ink-faint">The program counter is outside memory.</p>
            )}

            <div className="mt-auto border-t border-line pt-1.5 text-[12px] min-[1700px]:text-[14px] leading-4 text-ink-faint">
              A normal instruction subtracts mem[a] from mem[b]. If the result is zero or negative,
              execution jumps to c.
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
