import { Layers, Music } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { VelatoMachineState } from './interpreter';

interface VelatoStageProps {
  state: VelatoMachineState;
  output: string;
}

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const KEY_START = 60;
const KEY_COUNT = 24;
const COMMANDS: Array<[number, string]> = [
  [2, 'push next interval'],
  [4, 'add'],
  [5, 'subtract'],
  [7, 'multiply'],
  [9, 'print char'],
  [11, 'print number'],
  [12, 'reset root'],
];

function noteName(value: number): string {
  const semitone = ((value % 12) + 12) % 12;
  const octave = Math.floor(value / 12) - 1;
  return `${NOTE_NAMES[semitone]}${octave}`;
}

function isBlackKey(value: number): boolean {
  return NOTE_NAMES[((value % 12) + 12) % 12].includes('#');
}

export function VelatoStage({ state }: VelatoStageProps) {
  const reversedStack = [...state.stack].reverse();

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction ? `Last command: ${state.lastAction.label}` : 'Velato idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
      </div>

      <section className="border border-line bg-panel p-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Interval</span>
          <span className="border border-blueprint bg-blueprint/5 px-2 py-0.5 text-[13px] min-[1700px]:text-[15px] text-blueprint">
            root {state.rootNote}
          </span>
          {state.interval !== null && (
            <span className="border border-moss bg-moss/10 px-2 py-0.5 text-[13px] min-[1700px]:text-[15px] text-moss">
              {state.interval >= 0 ? '+' : ''}
              {state.interval} semitones → {state.command}
            </span>
          )}
          {state.currentNote && (
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
              target {state.currentNote}
            </span>
          )}
        </div>
      </section>

      <section className="border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <Music className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Piano keyboard</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">C4 to B5</span>
        </div>

        <div className="mt-2 flex h-20 items-end gap-px overflow-hidden border border-line bg-paper p-1">
          {Array.from({ length: KEY_COUNT }, (_, offset) => {
            const value = KEY_START + offset;
            const black = isBlackKey(value);
            const root = value === state.rootValue;
            const current = value === state.currentValue;
            return (
              <div
                key={value}
                className={cn(
                  'relative flex min-w-0 flex-1 items-end justify-center border-2 text-[8px]',
                  black
                    ? 'h-12 border-line bg-console text-console-text'
                    : 'h-full border-line bg-console-text text-console',
                  root && 'border-blueprint',
                  current && 'border-moss',
                )}
                title={`${noteName(value)} (${value})`}
              >
                <span className="pb-0.5">{noteName(value)}</span>
                {root && <span className="absolute left-0.5 top-0.5 text-[7px] text-blueprint">R</span>}
                {current && <span className="absolute right-0.5 top-0.5 text-[7px] text-moss">T</span>}
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-[minmax(0,1fr)_190px]">
        <section className="flex min-h-[180px] flex-col border border-line bg-panel p-2.5">
          <div className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Command map</div>
          <div className="mt-1.5 min-h-0 flex-1 space-y-1 overflow-y-auto">
            {COMMANDS.map(([interval, label]) => {
              const active = state.interval === interval;
              return (
                <div
                  key={interval}
                  className={cn(
                    'flex items-center gap-2 border px-2 py-1.5 text-[12px] min-[1700px]:text-[14px]',
                    active
                      ? 'border-moss bg-moss/10 text-moss'
                      : 'border-line bg-paper text-ink-soft',
                  )}
                >
                  <span className="font-mono">+{interval}</span>
                  <span>{label}</span>
                  {active && <span className="ml-auto text-[8px]">active</span>}
                </div>
              );
            })}
          </div>
        </section>

        <section className="flex min-h-[180px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <Layers className="h-3.5 w-3.5 text-ink-faint" />
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Stack</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
              depth {state.stack.length}
            </span>
          </div>

          <div className="mt-2 flex min-h-0 flex-1 flex-col justify-end gap-1 overflow-y-auto pr-1">
            {reversedStack.length === 0 ? (
              <div className="m-auto border border-dashed border-line px-3 py-4 text-center text-[12px] min-[1700px]:text-[14px] text-ink-faint">
                The stack is empty.
              </div>
            ) : (
              reversedStack.map((value, index) => (
                <div
                  key={`${index}-${value}`}
                  className={cn(
                    'animate-stack-drop flex items-center justify-between border px-2 py-1.5 font-mono text-[11px] min-[1700px]:text-[13px]',
                    index === 0
                      ? 'border-signal bg-signal text-panel'
                      : 'border-line bg-paper text-ink-soft',
                  )}
                >
                  <span className={index === 0 ? 'text-panel' : 'text-ink-faint'}>
                    {index === 0 ? 'top' : index}
                  </span>
                  <span className="tabular-nums">{value}</span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
