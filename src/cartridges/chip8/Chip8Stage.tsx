import { Cpu, Monitor } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { Chip8MachineState } from './interpreter';

interface Chip8StageProps {
  state: Chip8MachineState;
  output: string;
}

function hex(value: number, digits = 2): string {
  return value.toString(16).toUpperCase().padStart(digits, '0');
}

export function Chip8Stage({ state }: Chip8StageProps) {
  const on = new Set(state.pixels);
  const drawn = new Set(state.drawn);
  const erased = new Set(state.erased);

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction?.label ?? 'Fantasy console idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
        <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">{state.pixels.length} pixels on</span>
      </div>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-[minmax(0,1fr)_210px]">
        <section data-stage-primary="true" className="flex min-h-[240px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <Monitor className="h-3.5 w-3.5 text-ink-faint" />
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Phosphor display</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">64 by 32</span>
          </div>

          <div className="mt-2 flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-console p-2">
            <div
              className="grid aspect-[2/1] max-h-full w-full border border-line-strong"
              style={{
                gridTemplateColumns: 'repeat(64, minmax(0, 1fr))',
                gridTemplateRows: 'repeat(32, minmax(0, 1fr))',
              }}
            >
              {Array.from({ length: 64 * 32 }, (_, index) => {
                const isOn = on.has(index);
                const isDrawn = drawn.has(index);
                const isErased = erased.has(index);
                return (
                  <div
                    key={index}
                    className={cn(
                      'min-h-0 min-w-0',
                      isDrawn
                        ? 'bg-moss'
                        : isErased
                          ? 'bg-signal/40'
                          : isOn
                            ? 'bg-moss/60'
                            : 'bg-console',
                    )}
                  />
                );
              })}
            </div>
          </div>

          <div className="mt-1.5 flex flex-wrap gap-x-3 text-[11px] min-[1700px]:text-[13px] text-ink-faint">
            <span className="text-moss">new pixel</span>
            <span>existing pixel</span>
            <span className="text-signal">erased by XOR</span>
          </div>
        </section>

        <section data-stage-secondary="true" className="flex min-h-[200px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <Cpu className="h-3.5 w-3.5 text-ink-faint" />
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Registers</span>
          </div>

          <div className="mt-1.5 flex flex-wrap gap-1 text-[11px] min-[1700px]:text-[13px]">
            <span className="border border-line bg-paper px-1.5 py-0.5 text-ink-soft">
              I 0x{hex(state.i, 3)}
            </span>
            <span className="border border-line bg-paper px-1.5 py-0.5 text-ink-soft">
              PC 0x{hex(state.pcAddress, 3)}
            </span>
            <span className="border border-signal px-1.5 py-0.5 font-mono text-signal">
              {state.opcode}
            </span>
          </div>

          <div className="mt-2 grid min-h-0 flex-1 grid-cols-4 gap-1">
            {state.registers.map((value, index) => (
              <div
                key={index}
                className={cn(
                  'flex min-h-10 flex-col items-center justify-center border px-1',
                  index === 0xf && value !== 0
                    ? 'border-signal bg-signal-soft text-signal'
                    : value !== 0
                      ? 'border-moss/50 bg-moss/10 text-moss'
                      : 'border-line bg-paper text-ink-faint',
                )}
              >
                <span className="text-[8px]">V{hex(index, 1)}</span>
                <span className="font-mono text-[11px] min-[1700px]:text-[13px]">{hex(value)}</span>
              </div>
            ))}
          </div>

          <p className="mt-1.5 border-t border-line pt-1.5 text-[11px] min-[1700px]:text-[13px] leading-4 text-ink-faint">
            VF carries the draw collision and arithmetic carry flags.
          </p>
        </section>
      </div>
    </div>
  );
}
