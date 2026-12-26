import { Compass, Layers, Palette } from 'lucide-react';
import { cn } from '../../utils/cn';
import { colorAt } from './colors';
import type { PietMachineState } from './interpreter';

interface PietStageProps {
  state: PietMachineState;
  output: string;
}

const HUE_LABELS = ['R', 'Y', 'G', 'C', 'B', 'M'];
const LIGHTNESS_LABELS = ['light', 'normal', 'dark'];

function directionArrow(dp: number): string {
  return dp === 0 ? '→' : dp === 1 ? '↓' : dp === 2 ? '←' : '↑';
}

function directionName(dp: number): string {
  return dp === 0 ? 'right' : dp === 1 ? 'down' : dp === 2 ? 'left' : 'up';
}

export function PietStage({ state }: PietStageProps) {
  const current = colorAt(state.currentColor);
  const previous = state.lastTransition ? colorAt(state.lastTransition.fromColor) : null;
  const target = state.lastTransition ? colorAt(state.lastTransition.toColor) : null;
  const reversedStack = [...state.stack].reverse();

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction ? `Last opcode: ${state.lastAction.label}` : 'Piet machine idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
      </div>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-[minmax(0,1fr)_minmax(0,190px)]">
        <div className="flex min-h-0 flex-col gap-2.5">
          <section className="border border-line bg-panel p-2.5">
            <div className="flex items-center gap-2">
              <Palette className="h-3.5 w-3.5 text-ink-faint" />
              <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Color wheel</span>
              <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
                {current.name} ({current.hex})
              </span>
            </div>

            <div className="mt-2 grid grid-cols-6 gap-1">
              {LIGHTNESS_LABELS.map((lightnessLabel, lightness) =>
                HUE_LABELS.map((hueLabel, hue) => {
                  const index = hue * 3 + lightness;
                  const color = colorAt(index);
                  const isCurrent = state.currentColor === index;
                  const isTarget = state.lastTransition?.toColor === index;
                  return (
                    <div
                      key={index}
                      title={`${hueLabel} ${lightnessLabel}: ${color.name} (${index})`}
                      className={cn(
                        'flex h-8 items-center justify-center border text-[11px] min-[1700px]:text-[13px]',
                        isCurrent
                          ? 'border-signal outline outline-2 outline-offset-1 outline-signal'
                          : isTarget
                            ? 'border-blueprint outline outline-1 outline-offset-1 outline-blueprint'
                            : 'border-line',
                      )}
                      style={{ backgroundColor: color.hex }}
                    >
                      <span className="bg-panel/80 px-0.5 text-ink">{hueLabel}</span>
                    </div>
                  );
                }),
              )}
            </div>

            <div className="mt-1 flex items-center gap-1.5 text-[11px] min-[1700px]:text-[13px] text-ink-faint">
              <span>rows: {LIGHTNESS_LABELS.join(', ')}</span>
              <span className="ml-auto flex items-center gap-1">
                <span
                  className="h-3 w-3 border border-line"
                  style={{ backgroundColor: colorAt(18).hex }}
                />{' '}
                white
                <span
                  className="ml-1 h-3 w-3 border border-line"
                  style={{ backgroundColor: colorAt(19).hex }}
                />{' '}
                black
              </span>
            </div>
          </section>

          <section className="flex min-h-[150px] flex-1 flex-col border border-line bg-panel p-2.5">
            <div className="flex items-center gap-2">
              <Compass className="h-3.5 w-3.5 text-ink-faint" />
              <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Pointer</span>
              <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
                ip {state.ip.x}, {state.ip.y}
              </span>
            </div>

            <div className="mt-2 grid flex-1 grid-cols-[1fr_auto_1fr] items-center gap-2">
              <div className="border border-line bg-paper px-2 py-2 text-center">
                <div className="text-[11px] min-[1700px]:text-[13px] text-ink-faint">DP</div>
                <div className="font-mono text-xl text-signal">{directionArrow(state.dp)}</div>
                <div className="text-[11px] min-[1700px]:text-[13px] text-ink-faint">{directionName(state.dp)}</div>
              </div>

              <div className="border border-line bg-paper px-3 py-2 text-center">
                <div className="text-[11px] min-[1700px]:text-[13px] text-ink-faint">codel</div>
                <div className="font-mono text-lg text-ink">{state.currentBlockSize}</div>
                <div className="text-[11px] min-[1700px]:text-[13px] text-ink-faint">pixels</div>
              </div>

              <div className="border border-line bg-paper px-2 py-2 text-center">
                <div className="text-[11px] min-[1700px]:text-[13px] text-ink-faint">CC</div>
                <div className="font-mono text-xl text-blueprint">
                  {state.cc === 0 ? 'L' : 'R'}
                </div>
                <div className="text-[11px] min-[1700px]:text-[13px] text-ink-faint">
                  {state.cc === 0 ? 'left' : 'right'}
                </div>
              </div>
            </div>

            <div className="mt-2 border-t border-line pt-1.5 text-[12px] min-[1700px]:text-[14px] leading-4 text-ink-faint">
              {state.lastTransition ? (
                <>
                  {previous?.name} to {target?.name}: hue +{state.lastTransition.deltaHue},
                  lightness +{state.lastTransition.deltaLightness}. Opcode{' '}
                  {state.lastTransition.opcode} is {state.lastTransition.opcodeName}.
                </>
              ) : (
                'The first codel runs before any color transition.'
              )}
            </div>
          </section>
        </div>

        <section className="flex min-h-[220px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <Layers className="h-3.5 w-3.5 text-ink-faint" />
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Stack</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
              depth {state.stack.length}
            </span>
          </div>

          <div className="mt-2 flex min-h-0 flex-1 flex-col justify-end gap-1.5 overflow-y-auto pr-1">
            {reversedStack.length === 0 ? (
              <div className="m-auto border border-dashed border-line px-4 py-5 text-center text-[13px] min-[1700px]:text-[15px] text-ink-faint">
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

          <div className="mt-1.5 border-t border-line pt-1.5 text-[11px] min-[1700px]:text-[13px] leading-4 text-ink-faint">
            Opcodes come from the hue and lightness deltas, then operate on this stack.
          </div>
        </section>
      </div>
    </div>
  );
}
