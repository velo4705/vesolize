import { Cpu, List, MemoryStick } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { Ves8Flags, Ves8MachineState } from './interpreter';

const MEMORY_SIZE = 256;
const MEMORY_WINDOW = 32;
const MEMORY_COLUMNS = 8;

interface Ves8StageProps {
  state: Ves8MachineState;
  output: string;
}

function toHex(value: number): string {
  return value.toString(16).toUpperCase().padStart(2, '0');
}

function Flag({ letter, on, name }: { letter: string; on: boolean; name: string }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center border px-2 py-1.5',
        on ? 'border-signal bg-signal-soft' : 'border-line bg-paper',
      )}
      title={name}
    >
      <span className={cn('font-mono text-sm font-semibold', on ? 'text-signal' : 'text-ink-faint')}>
        {letter}
      </span>
      <span className="mt-0.5 text-[8px] text-ink-faint">{on ? 'on' : 'off'}</span>
    </div>
  );
}

function flagsOf(flags: Ves8Flags): Array<{ letter: string; on: boolean; name: string }> {
  return [
    { letter: 'Z', on: flags.zero, name: 'zero' },
    { letter: 'N', on: flags.negative, name: 'negative' },
    { letter: 'C', on: flags.carry, name: 'carry' },
  ];
}

export function Ves8Stage({ state }: Ves8StageProps) {
  const anchor = state.lastAction?.writeAddress ?? state.lastAction?.readAddress ?? 0x80;
  const windowStart = Math.max(
    0,
    Math.min(MEMORY_SIZE - MEMORY_WINDOW, Math.floor((anchor - MEMORY_WINDOW / 2) / 8) * 8),
  );
  const memoryCells = Array.from({ length: MEMORY_WINDOW }, (_, offset) => {
    const address = windowStart + offset;
    return { address, value: state.memory[address] ?? 0 };
  });

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction ? `Last action: ${state.lastAction.mnemonic}` : 'CPU idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
      </div>

      <section className="flex h-[180px] shrink-0 flex-col border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <List className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Program</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            {state.program.length} instructions
          </span>
        </div>

        <div className="mt-1.5 min-h-0 flex-1 overflow-y-auto pr-1">
          {state.program.length === 0 ? (
            <p className="border border-dashed border-line px-2.5 py-3 text-[13px] min-[1700px]:text-[15px] text-ink-faint">
              Nothing assembled.
            </p>
          ) : (
            state.program.map((line) => {
              const active = state.lastInstructionIndex === line.index;
              const next = state.pc === line.index;
              return (
                <div
                  key={line.index}
                  className={cn(
                    'flex items-start gap-2 border-b border-line px-1.5 py-1.5 text-[13px] min-[1700px]:text-[15px] last:border-b-0',
                    active
                      ? 'border-l-2 border-l-signal bg-signal-soft text-signal'
                      : 'text-ink-soft',
                  )}
                >
                  <span className="w-4 shrink-0 text-[11px] min-[1700px]:text-[13px] text-ink-faint">{line.index}</span>
                  {line.label && <span className="text-ochre">{line.label}:</span>}
                  <span className={cn('min-w-0 flex-1 font-mono', active && 'text-signal')}>
                    {line.text}
                  </span>
                  {next && (
                    <span className="border border-line px-1 text-[8px] text-ink-faint">pc</span>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <section data-stage-primary="true" className="flex min-h-[170px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <Cpu className="h-3.5 w-3.5 text-ink-faint" />
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Registers</span>
          </div>

          <div className="mt-2 grid flex-1 grid-cols-[1.1fr_0.9fr] gap-px border border-line bg-line">
            <div className="flex flex-col justify-center bg-paper px-2.5 py-2">
              <div className="text-[11px] min-[1700px]:text-[13px] text-ink-faint">accumulator A</div>
              <div className="mt-0.5 font-mono text-xl font-semibold tabular-nums text-ink">
                {state.a}
              </div>
              <div className="font-mono text-[9px] text-ink-faint">0x{toHex(state.a)}</div>
            </div>
            <div className="flex flex-col justify-center bg-paper px-2.5 py-2">
              <div className="text-[11px] min-[1700px]:text-[13px] text-ink-faint">program counter</div>
              <div className="mt-0.5 font-mono text-xl font-semibold tabular-nums text-signal">
                {state.pc}
              </div>
              <div className="text-[11px] min-[1700px]:text-[13px] text-ink-faint">instruction index</div>
            </div>
          </div>

          <div className="mt-2 flex items-center gap-1.5">
            {flagsOf(state.flags).map((flag) => (
              <Flag key={flag.letter} letter={flag.letter} on={flag.on} name={flag.name} />
            ))}
            <span className="ml-auto text-[11px] min-[1700px]:text-[13px] text-ink-faint">flags</span>
          </div>
        </section>

        <section data-stage-secondary="true" className="flex min-h-[150px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <MemoryStick className="h-3.5 w-3.5 text-ink-faint" />
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Memory</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
              {windowStart} to {windowStart + MEMORY_WINDOW - 1}
            </span>
          </div>

          <div className="mt-1.5 flex min-h-0 flex-1 flex-col">
            <div
              className="grid flex-1 gap-px border border-line bg-line"
              style={{
                gridTemplateColumns: `repeat(${MEMORY_COLUMNS}, minmax(0, 1fr))`,
                gridAutoRows: 'minmax(30px, 1fr)',
              }}
            >
              {memoryCells.map(({ address, value }) => {
                const read = state.lastAction?.readAddress === address;
                const written = state.lastAction?.writeAddress === address;
                return (
                  <div
                    key={address}
                    className={cn(
                      'flex min-w-0 flex-col items-center justify-center px-0.5',
                      written
                        ? 'bg-moss text-panel'
                        : read
                          ? 'bg-blueprint text-panel'
                          : 'bg-paper text-ink',
                    )}
                    title={`address ${address}, decimal ${value}`}
                  >
                    <span
                      className={cn(
                        'text-[7px]',
                        written || read ? 'text-panel' : 'text-ink-faint',
                      )}
                    >
                      {address}
                    </span>
                    <span className="font-mono text-[11px] min-[1700px]:text-[13px] tabular-nums">{toHex(value)}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 border-t border-line pt-1.5 text-[11px] min-[1700px]:text-[13px] text-ink-faint">
            <span className="text-blueprint">read</span>
            <span className="text-moss">write</span>
            <span className="ml-auto">anchor {anchor}</span>
          </div>
        </section>
      </div>
    </div>
  );
}
