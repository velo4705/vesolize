import { Binary } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { HammingMachineState } from './interpreter';

interface HammingStageProps {
  state: HammingMachineState;
  output: string;
}

const REGION_POSITIONS: Record<number, { x: number; y: number }> = {
  1: { x: 24, y: 30 },
  2: { x: 76, y: 30 },
  3: { x: 50, y: 28 },
  4: { x: 50, y: 70 },
  5: { x: 37, y: 52 },
  6: { x: 63, y: 52 },
  7: { x: 50, y: 44 },
};

function paritySlot(position: number): boolean {
  return position === 1 || position === 2 || position === 4;
}

export function HammingStage({ state }: HammingStageProps) {
  const checkMap = new Map(state.checks.map((check) => [check.name, check]));

  const circleFor = (name: 'P1' | 'P2' | 'P4') => {
    const check = checkMap.get(name);
    return check ? (check.ok ? 'var(--color-moss)' : 'var(--color-signal)') : 'var(--color-line)';
  };

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction?.detail ?? 'Hamming frame idle'}
        </span>
        <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
          {state.command ?? 'no command'}
        </span>
      </div>

      <section className="border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <Binary className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">7-slot bit frame</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            {state.dataInput ? `data ${state.dataInput}` : 'positions 1 to 7'}
          </span>
        </div>

        <div className="mt-2 grid grid-cols-7 gap-1">
          {state.frame.map((bit, index) => {
            const position = index + 1;
            const parity = paritySlot(position);
            const flipped = state.flippedIndex === position;
            const corrected = state.correctedIndex === position;
            return (
              <div
                key={position}
                className={cn(
                  'flex flex-col items-center border px-1 py-1',
                  corrected
                    ? 'border-moss bg-moss/10 text-moss'
                    : flipped
                      ? 'border-signal bg-signal-soft text-signal'
                      : parity
                        ? 'border-ochre bg-ochre/10 text-ochre'
                        : 'border-blueprint bg-blueprint/10 text-blueprint',
                )}
              >
                <span className="text-[8px] opacity-70">{position}</span>
                <span className="font-mono text-base font-semibold">{bit}</span>
                <span className="text-[7px]">{parity ? 'parity' : 'data'}</span>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-[minmax(0,1fr)_250px]">
        <section className="flex min-h-[240px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Parity circles</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">P1, P2, P4</span>
          </div>

          <div className="mt-2 min-h-0 flex-1 border border-line bg-paper p-2">
            <svg viewBox="0 0 100 90" className="h-full w-full" aria-hidden="true">
              <circle
                cx="38"
                cy="35"
                r="24"
                fill={circleFor('P1')}
                fillOpacity="0.08"
                stroke={circleFor('P1')}
                strokeWidth="1"
              />
              <circle
                cx="62"
                cy="35"
                r="24"
                fill={circleFor('P2')}
                fillOpacity="0.08"
                stroke={circleFor('P2')}
                strokeWidth="1"
              />
              <circle
                cx="50"
                cy="57"
                r="24"
                fill={circleFor('P4')}
                fillOpacity="0.08"
                stroke={circleFor('P4')}
                strokeWidth="1"
              />

              <text x="10" y="10" fontSize="4" fill="var(--color-ochre)">P1</text>
              <text x="84" y="10" fontSize="4" fill="var(--color-blueprint)">P2</text>
              <text x="47" y="86" fontSize="4" fill="var(--color-moss)">P4</text>

              {Object.entries(REGION_POSITIONS).map(([positionText, point]) => {
                const position = Number(positionText);
                return (
                  <text
                    key={position}
                    x={point.x}
                    y={point.y}
                    textAnchor="middle"
                    fontSize="3.6"
                    fill="var(--color-ink)"
                    fontFamily="var(--font-mono)"
                  >
                    {position}:{state.frame[position - 1] ?? 0}
                  </text>
                );
              })}
            </svg>
          </div>
        </section>

        <div className="flex min-h-0 flex-col gap-2.5">
          <section className="border border-line bg-panel p-2.5">
            <div className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Parity checks</div>
            <div className="mt-1.5 space-y-1">
              {state.checks.length === 0 ? (
                <div className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">No checks yet.</div>
              ) : (
                state.checks.map((check) => (
                  <div
                    key={check.name}
                    className={cn(
                      'flex items-center gap-1 border px-1.5 py-1 text-[11px] min-[1700px]:text-[13px]',
                      check.ok
                        ? 'border-moss text-moss'
                        : 'border-signal bg-signal-soft text-signal',
                    )}
                  >
                    <span className="w-5">{check.name}</span>
                    <span className="font-mono">{check.positions.join('⊕')}</span>
                    <span className="ml-auto">= {check.parity}</span>
                    <span>{check.ok ? 'ok' : 'bad'}</span>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="flex min-h-[130px] flex-1 flex-col border border-line bg-panel p-2.5">
            <div className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Decode result</div>
            <div className="mt-1.5 space-y-1 text-[12px] min-[1700px]:text-[14px] text-ink-soft">
              <div className="flex justify-between border-b border-line pb-1">
                <span>syndrome</span>
                <span className="font-mono text-ink">{state.syndrome ?? '-'}</span>
              </div>
              <div className="flex justify-between border-b border-line pb-1">
                <span>corrected bit</span>
                <span className={state.correctedIndex ? 'text-moss' : 'text-ink-faint'}>
                  {state.correctedIndex ?? '-'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>decoded</span>
                <span className="font-mono text-signal">{state.decoded ?? '-'}</span>
              </div>
            </div>
            <p className="mt-auto border-t border-line pt-1.5 text-[11px] min-[1700px]:text-[13px] leading-4 text-ink-faint">
              The syndrome is the binary address P4P2P1 of the corrupted position.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
