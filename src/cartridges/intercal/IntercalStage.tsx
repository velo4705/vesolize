import { Binary, Scale, Terminal } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { IntercalMachineState } from './interpreter';

interface IntercalStageProps {
  state: IntercalMachineState;
  output: string;
}

function binary(value: number, count = 16): string {
  return (value & 0xffff).toString(2).padStart(count, '0').slice(-count);
}

function BitRow({
  label,
  value,
  count = 16,
  tone,
  resultColors,
}: {
  label: string;
  value: number;
  count?: number;
  tone: 'blueprint' | 'moss' | 'ink';
  resultColors?: Array<'blueprint' | 'moss' | 'line'>;
}) {
  const bits = binary(value, count).split('');
  const toneClass =
    tone === 'blueprint' ? 'text-blueprint' : tone === 'moss' ? 'text-moss' : 'text-ink';

  return (
    <div className="flex min-w-0 items-center gap-2">
      <span className="w-10 shrink-0 text-[12px] min-[1700px]:text-[14px] text-ink-faint">{label}</span>
      <div className="flex min-w-0 flex-1 gap-px">
        {bits.map((bit, index) => {
          const color = resultColors?.[index];
          return (
            <span
              key={index}
              className={cn(
                'flex h-5 min-w-0 flex-1 items-center justify-center border font-mono text-[9px]',
                color && 'animate-cell-pop',
                color === 'blueprint'
                  ? 'border-blueprint bg-blueprint/10 text-blueprint'
                  : color === 'moss'
                    ? 'border-moss bg-moss/10 text-moss'
                    : color === 'line'
                      ? 'border-line text-ink-faint'
                      : bit === '1'
                        ? `border-line bg-paper ${toneClass}`
                        : 'border-line bg-panel text-ink-faint',
              )}
              style={color ? { animationDelay: `${index * 18}ms` } : undefined}
              title={`bit ${count - 1 - index}`}
            >
              {bit}
            </span>
          );
        })}
      </div>
    </div>
  );
}

export function IntercalStage({ state, output }: IntercalStageProps) {
  const politenessPercent = Math.min(100, Math.max(0, state.politeness.ratio * 100));
  const bitwise = state.lastBitwise;

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction?.label ?? 'INTERCAL machine idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
      </div>

      <section className="border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <Scale className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Politeness gauge</span>
          <span
            className={cn(
              'ml-auto text-[12px] min-[1700px]:text-[14px]',
              state.politeness.valid ? 'text-moss' : 'text-signal',
            )}
          >
            {Math.round(politenessPercent)}% PLEASE
          </span>
        </div>

        <div className="relative mt-3 h-2 bg-line">
          <div className="absolute inset-y-0 left-[20%] w-[13.33%] border-x border-moss bg-moss/20" />
          <div
            className={cn(
              'absolute -top-1 h-4 w-1 -translate-x-1/2',
              state.politeness.valid ? 'bg-moss' : 'bg-signal',
            )}
            style={{ left: `${politenessPercent}%` }}
          />
        </div>
        <div className="mt-1 flex justify-between text-[11px] min-[1700px]:text-[13px] text-ink-faint">
          <span>0% too rude</span>
          <span className="text-moss">20% to 33% safe</span>
          <span>100% too polite</span>
        </div>
        <div className="mt-1 text-[12px] min-[1700px]:text-[14px] text-ink-soft">
          {state.politeness.please} of {state.politeness.total} statements say PLEASE.
        </div>
      </section>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-[minmax(0,1fr)_220px]">
        <section className="flex min-h-[220px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <Binary className="h-3.5 w-3.5 text-ink-faint" />
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Bit weaving</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
              {bitwise ? bitwise.kind : 'waiting'}
            </span>
          </div>

          {bitwise ? (
            <div className="mt-2 flex min-h-0 flex-1 flex-col justify-center gap-2">
              <BitRow
                label="A"
                value={bitwise.a}
                count={bitwise.kind === 'mingle' ? 8 : 16}
                tone="blueprint"
              />
              <BitRow
                label={bitwise.kind === 'mingle' ? 'B' : 'mask'}
                value={bitwise.b}
                count={bitwise.kind === 'mingle' ? 8 : 16}
                tone="moss"
              />
              <div className="border-t border-line pt-2">
                <BitRow
                  label="result"
                  value={bitwise.result}
                  count={16}
                  tone="ink"
                  resultColors={Array.from({ length: 16 }, (_, index) =>
                    bitwise.kind === 'mingle'
                      ? index % 2 === 0
                        ? 'blueprint'
                        : 'moss'
                      : ((bitwise.b >> (15 - index)) & 1) === 1
                        ? 'moss'
                        : 'line',
                  )}
                />
              </div>
              <div className="font-mono text-[10px] text-ink-faint">
                {bitwise.a} {bitwise.kind === 'mingle' ? '$' : '~'} {bitwise.b} ={' '}
                <span className="text-signal">{bitwise.result}</span>
              </div>
            </div>
          ) : (
            <div className="mt-2 flex flex-1 items-center justify-center border border-dashed border-line px-4 text-center text-[13px] min-[1700px]:text-[15px] text-ink-faint">
              Run an assignment with $ (mingle) or ~ (select) to weave bits here.
            </div>
          )}
        </section>

        <div className="flex min-h-0 flex-col gap-2.5">
          <section className="border border-line bg-panel p-2.5">
            <div className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">16-bit variables</div>
            <div className="mt-1.5 max-h-32 space-y-1 overflow-y-auto">
              {state.variables.map((variable) => (
                <div
                  key={variable.name}
                  className="flex items-baseline gap-2 border-b border-line pb-1 text-[12px] min-[1700px]:text-[14px] last:border-b-0"
                >
                  <span className="w-8 text-ink-soft">{variable.name}</span>
                  <span className="font-mono text-ink">{variable.value}</span>
                  <span className="ml-auto font-mono text-[8px] text-ink-faint">
                    0x{variable.value.toString(16).toUpperCase().padStart(4, '0')}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="flex min-h-[120px] flex-1 flex-col border border-line bg-console p-2.5">
            <div className="flex items-center gap-2 border-b border-console-text/15 pb-1.5">
              <Terminal className="h-3 w-3 text-console-text/55" />
              <span className="text-[12px] min-[1700px]:text-[14px] text-console-text/65">Roman numeral console</span>
            </div>
            <div className="mt-1.5 min-h-0 flex-1 overflow-y-auto text-[12px] min-[1700px]:text-[14px] leading-5 text-console-text">
              {output ? (
                <pre className="whitespace-pre-wrap break-words">{output}</pre>
              ) : (
                <span className="text-console-text/55">READ OUT writes here.</span>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
