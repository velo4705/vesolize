import { ArrowLeftRight, KeyRound, Lock } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { CryptoMachineState, CryptoOwner } from './interpreter';

interface CryptoStageProps {
  state: CryptoMachineState;
  output: string;
}

const OWNER_CLASS: Record<CryptoOwner, string> = {
  alice: 'border-signal text-signal',
  bob: 'border-blueprint text-blueprint',
  public: 'border-ochre text-ochre',
  shared: 'border-moss text-moss',
};

function VariableChips({
  state,
  owner,
}: {
  state: CryptoMachineState;
  owner: CryptoOwner;
}) {
  const items = state.variables.filter((variable) => variable.owner === owner);
  return (
    <div className="mt-1.5 space-y-1">
      {items.length === 0 ? (
        <div className="text-[11px] min-[1700px]:text-[13px] text-ink-faint">No values yet.</div>
      ) : (
        items.map((variable) => (
          <div
            key={variable.name}
            className={cn(
              'flex items-center justify-between border bg-paper px-1.5 py-1 font-mono text-[10px]',
              OWNER_CLASS[owner],
            )}
          >
            <span>{variable.name}</span>
            <span className="text-ink">{variable.value}</span>
          </div>
        ))
      )}
    </div>
  );
}

export function CryptoStage({ state }: CryptoStageProps) {
  const shared = state.variables.filter((variable) => variable.owner === 'shared');
  const publicVars = state.variables.filter((variable) => variable.owner === 'public');
  const modulus = state.modulus;
  const result = state.result;
  const angle =
    modulus && result !== null ? ((result % modulus) / modulus) * Math.PI * 2 - Math.PI / 2 : -Math.PI / 2;
  const dotX = 40 + Math.cos(angle) * 27;
  const dotY = 40 + Math.sin(angle) * 27;

  const keyBadges = (() => {
    const get = (name: string) => state.variables.find((item) => item.name === name)?.value;
    if (state.algorithm === 'rsa') {
      return [
        `public (E=${get('E') ?? '-'}, N=${get('N') ?? '-'})`,
        `private D=${get('D') ?? '-'}`,
      ];
    }
    return [
      `public (p=${get('PRIME') ?? '-'}, g=${get('GEN') ?? '-'})`,
      `shared S=${get('SHARED') ?? '-'}`,
    ];
  })();

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction?.detail ?? 'Crypto machine idle'}
        </span>
        <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
          {state.algorithm === 'rsa' ? 'RSA' : 'Diffie-Hellman'}
        </span>
      </div>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-[minmax(0,1fr)_120px_minmax(0,1fr)]">
        <section className="flex min-h-[180px] min-w-0 flex-col border border-signal bg-signal-soft/25 p-2.5">
          <div className="flex items-center gap-2 border-b border-line pb-1">
            <KeyRound className="h-3.5 w-3.5 text-signal" />
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-signal">Alice</span>
            <span className="ml-auto text-[11px] min-[1700px]:text-[13px] text-ink-faint">sender</span>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            <VariableChips state={state} owner="alice" />
          </div>
        </section>

        <section className="relative flex min-h-[120px] flex-col items-center border border-ochre bg-ochre/5 p-2">
          <div className="absolute bottom-2 left-1/2 top-2 w-px bg-line" />
          <div className="relative z-10 flex items-center gap-1 text-[11px] min-[1700px]:text-[13px] text-ochre">
            <ArrowLeftRight className="h-3 w-3" />
            public wire
          </div>

          <div className="relative z-10 mt-1.5 flex min-h-0 flex-1 flex-col items-center justify-center gap-1 overflow-y-auto">
            {state.packets.length === 0 ? (
              <div className="border border-dashed border-line bg-panel px-2 py-2 text-center text-[8px] text-ink-faint">
                quiet channel
              </div>
            ) : (
              state.packets.map((packet, index) => (
                <div
                  key={`${packet.label}-${index}`}
                  className="animate-cell-pop w-full border border-ochre bg-panel px-1 py-1 text-center text-ochre"
                >
                  <div className="flex items-center justify-center gap-1 text-[11px] min-[1700px]:text-[13px]">
                    <span>{packet.from === 'alice' ? '→' : '←'}</span>
                    {packet.encrypted && <Lock className="h-2.5 w-2.5" />}
                    <span>{packet.label}</span>
                  </div>
                  <div className="text-[7px] text-ink-faint">
                    {packet.from} to {packet.to}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="relative z-10 mt-1 flex w-full flex-wrap justify-center gap-0.5 border-t border-line pt-1">
            {publicVars.map((variable) => (
              <span
                key={variable.name}
                className="border border-ochre px-1 text-[7px] text-ochre"
                title={`${variable.name} = ${variable.value}`}
              >
                {variable.name}={variable.value}
              </span>
            ))}
          </div>
        </section>

        <section className="flex min-h-[180px] min-w-0 flex-col border border-blueprint bg-blueprint/5 p-2.5">
          <div className="flex items-center gap-2 border-b border-line pb-1">
            <KeyRound className="h-3.5 w-3.5 text-blueprint" />
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-blueprint">Bob</span>
            <span className="ml-auto text-[11px] min-[1700px]:text-[13px] text-ink-faint">receiver</span>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            <VariableChips state={state} owner="bob" />
          </div>
        </section>
      </div>

      {shared.length > 0 && (
        <div className="flex flex-wrap items-center gap-1 border border-moss bg-moss/10 px-2 py-1">
          <span className="text-[11px] min-[1700px]:text-[13px] text-moss">shared</span>
          {shared.map((variable) => (
            <span
              key={variable.name}
              className="border border-moss bg-panel px-1 font-mono text-[9px] text-moss"
            >
              {variable.name}={variable.value}
            </span>
          ))}
        </div>
      )}

      <section className="border border-line bg-panel p-2.5">
        <div className="grid gap-2 sm:grid-cols-[96px_minmax(0,1fr)]">
          <div className="flex flex-col items-center justify-center border border-line bg-paper p-1">
            <svg viewBox="0 0 80 80" className="h-20 w-20" aria-hidden="true">
              <circle
                cx="40"
                cy="40"
                r="27"
                fill="none"
                stroke="var(--color-line)"
                strokeWidth="1"
              />
              {Array.from({ length: 12 }, (_, index) => {
                const tick = (index / 12) * Math.PI * 2 - Math.PI / 2;
                return (
                  <line
                    key={index}
                    x1={40 + Math.cos(tick) * 24}
                    y1={40 + Math.sin(tick) * 24}
                    x2={40 + Math.cos(tick) * 27}
                    y2={40 + Math.sin(tick) * 27}
                    stroke="var(--color-line-strong)"
                    strokeWidth="0.8"
                  />
                );
              })}
              <line
                x1="40"
                y1="40"
                x2={dotX}
                y2={dotY}
                stroke="var(--color-signal)"
                strokeWidth="1.5"
              />
              <circle cx={dotX} cy={dotY} r="3" fill="var(--color-signal)" />
              <text
                x="40"
                y="38"
                textAnchor="middle"
                fontSize="7"
                fill="var(--color-ink-faint)"
                fontFamily="var(--font-mono)"
              >
                mod
              </text>
              <text
                x="40"
                y="46"
                textAnchor="middle"
                fontSize="8"
                fill="var(--color-ink)"
                fontFamily="var(--font-mono)"
              >
                {modulus ?? '-'}
              </text>
            </svg>
            <div className="text-[11px] min-[1700px]:text-[13px] text-ink-faint">
              result {result ?? '-'}
            </div>
          </div>

          <div className="min-w-0">
            <div className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">Modular math</div>
            <div className="mt-1 break-words border border-line bg-paper px-2 py-1.5 font-mono text-[11px] min-[1700px]:text-[13px] text-ink">
              {state.activeExpression ?? 'No operation yet.'}
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {keyBadges.map((badge) => (
                <span
                  key={badge}
                  className="border border-line bg-paper px-1.5 py-0.5 font-mono text-[9px] text-ink-soft"
                >
                  {badge}
                </span>
              ))}
            </div>
            <p className="mt-1.5 text-[11px] min-[1700px]:text-[13px] leading-4 text-ink-faint">
              The clock shows where the result lands modulo the current prime or
              modulus. The wire is public; the secrets and shared result sit on the
              endpoint cards.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
