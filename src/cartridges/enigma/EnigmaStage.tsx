import { Settings, Terminal } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { EnigmaMachineState } from './interpreter';

interface EnigmaStageProps {
  state: EnigmaMachineState;
  output: string;
}

export function EnigmaStage({ state, output }: EnigmaStageProps) {
  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction?.label ?? 'Enigma idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
        <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">
          {state.inputChar ?? '-'} to {state.outputChar ?? '-'}
        </span>
      </div>

      <section className="border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <Settings className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Rotor windows</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">stepping before encryption</span>
        </div>

        <div className="mt-2 grid grid-cols-3 gap-2">
          {state.rotors.map((rotor) => {
            const atNotch = rotor.position === rotor.notch;
            return (
              <div
                key={rotor.name}
                className={cn(
                  'flex flex-col items-center border px-2 py-1.5',
                  rotor.stepped
                    ? 'border-signal bg-signal-soft text-signal'
                    : atNotch
                      ? 'border-ochre bg-ochre/10 text-ochre'
                      : 'border-line bg-paper text-ink',
                )}
              >
                <span className="text-[11px] min-[1700px]:text-[13px] text-ink-faint">Rotor {rotor.name}</span>
                <span className="font-mono text-2xl font-semibold">{rotor.position}</span>
                <span className="text-[8px] text-ink-faint">notch {rotor.notch}</span>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-[minmax(0,1fr)_230px]">
        <section className="flex min-h-[210px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Cipher signal path</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">forward then reflected</span>
          </div>

          <div className="mt-2 flex min-h-0 flex-1 flex-wrap content-start gap-1 overflow-y-auto border border-line bg-paper p-2">
            {state.path.length === 0 ? (
              <div className="flex h-full w-full items-center justify-center text-[13px] min-[1700px]:text-[15px] text-ink-faint">
                Type a letter to trace it through the machine.
              </div>
            ) : (
              state.path.map((stage, index) => (
                <div key={`${stage.label}-${index}`} className="flex items-center gap-1">
                  <div
                    className={cn(
                      'flex min-w-10 flex-col items-center border px-1.5 py-1',
                      stage.reflected
                        ? 'border-moss bg-moss/10 text-moss'
                        : 'border-blueprint bg-blueprint/5 text-blueprint',
                    )}
                  >
                    <span className="text-[8px] opacity-70">{stage.label}</span>
                    <span className="font-mono text-[11px] min-[1700px]:text-[13px]">
                      {stage.from}
                      <span className="text-ink-faint">›</span>
                      {stage.to}
                    </span>
                  </div>
                  {index < state.path.length - 1 && (
                    <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">→</span>
                  )}
                </div>
              ))
            )}
          </div>
        </section>

        <div className="flex min-h-0 flex-col gap-2.5">
          <section className="border border-line bg-panel p-2.5">
            <div className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Plugboard</div>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {state.plugboard.length === 0 ? (
                <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">No cables.</span>
              ) : (
                state.plugboard.map(([left, right]) => (
                  <span
                    key={`${left}-${right}`}
                    className="border border-line bg-paper px-1.5 py-0.5 text-[12px] min-[1700px]:text-[14px] text-ink-soft"
                  >
                    {left} to {right}
                  </span>
                ))
              )}
            </div>
          </section>

          <section className="flex min-h-[130px] flex-1 flex-col border border-line bg-console p-2.5">
            <div className="flex items-center gap-2 border-b border-console-text/15 pb-1.5">
              <Terminal className="h-3 w-3 text-console-text/55" />
              <span className="text-[12px] min-[1700px]:text-[14px] text-console-text/65">Ciphertext</span>
            </div>
            <div className="mt-1.5 min-h-0 flex-1 overflow-y-auto">
              {output ? (
                <pre className="whitespace-pre-wrap break-words font-mono text-[13px] min-[1700px]:text-[15px] leading-6 text-console-text">
                  {output}
                </pre>
              ) : (
                <span className="text-[13px] min-[1700px]:text-[15px] text-console-text/55">
                  Encrypted letters appear here.
                </span>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
