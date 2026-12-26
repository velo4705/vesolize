import { ArrowDown, Binary, Fingerprint } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { BloomMachineState, BloomStatus } from './interpreter';

interface BloomStageProps {
  state: BloomMachineState;
  output: string;
}

function statusClass(status: BloomStatus | undefined, bit: number): string {
  if (status === 'collision') return 'border-ochre bg-ochre/15 text-ochre';
  if (status === 'miss') return 'border-signal bg-signal-soft text-signal';
  if (status === 'hit') return 'border-moss bg-moss/15 text-moss';
  if (status === 'set') return 'border-moss bg-moss/10 text-moss';
  if (status === 'already') return 'border-blueprint bg-blueprint/10 text-blueprint';
  return bit === 1 ? 'border-line bg-paper text-ink' : 'border-line bg-panel text-ink-faint';
}

function verdict(state: BloomMachineState): { text: string; className: string } {
  if (state.command === 'ADD') {
    return { text: 'bits updated', className: 'border-blueprint text-blueprint' };
  }
  if (state.result === null) {
    return { text: 'waiting', className: 'border-line text-ink-faint' };
  }
  if (state.falsePositive) {
    return { text: 'false positive', className: 'border-ochre bg-ochre/10 text-ochre' };
  }
  if (state.result) {
    return { text: 'true positive', className: 'border-moss bg-moss/10 text-moss' };
  }
  return { text: 'definite negative', className: 'border-signal bg-signal-soft text-signal' };
}

export function BloomStage({ state }: BloomStageProps) {
  const result = verdict(state);
  const namesByIndex = new Map<number, string[]>();
  for (const hash of state.hashes) {
    namesByIndex.set(hash.index, [...(namesByIndex.get(hash.index) ?? []), hash.name]);
  }
  const statusByIndex = new Map<number, BloomStatus>();
  for (const hash of state.hashes) {
    const current = statusByIndex.get(hash.index);
    const priority: BloomStatus[] = ['collision', 'miss', 'hit', 'set', 'already'];
    if (!current || priority.indexOf(hash.status) < priority.indexOf(current)) {
      statusByIndex.set(hash.index, hash.status);
    }
  }

  return (
    <div className="flex h-full flex-col gap-2">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction?.label ?? 'Bloom filter idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
        <span>{/* spacing keeps the header balanced */}</span>
      </div>

      <section className="flex flex-wrap items-center gap-2 border border-line bg-panel px-2.5 py-2">
        <Fingerprint className="h-3.5 w-3.5 text-ink-faint" />
        <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">key</span>
        <span className="font-mono text-[13px] min-[1700px]:text-[15px] text-ink">{state.key ?? 'none'}</span>
        {state.command && (
          <span className="border border-line px-1.5 py-0.5 font-mono text-[9px] text-ink-soft">
            {state.command}
          </span>
        )}
        <span className={cn('ml-auto border px-1.5 py-0.5 text-[11px] min-[1700px]:text-[13px]', result.className)}>
          {result.text}
        </span>
      </section>

      <div className="flex justify-center text-ink-faint">
        <ArrowDown className="h-3.5 w-3.5" />
      </div>

      <section className="border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Hash calculators</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">index mod 16</span>
        </div>

        <div className="mt-1.5 grid grid-cols-3 gap-1.5">
          {(['H1', 'H2', 'H3'] as const).map((name) => {
            const hash = state.hashes.find((item) => item.name === name);
            return (
              <div
                key={name}
                className={cn(
                  'flex flex-col items-center border px-2 py-1.5',
                  hash ? statusClass(hash.status, hash.bit) : 'border-line bg-paper text-ink-faint',
                )}
              >
                <span className="text-[11px] min-[1700px]:text-[13px]">{name}</span>
                <span className="font-mono text-lg font-semibold">{hash?.index ?? '-'}</span>
                <span className="text-[8px]">
                  bit {hash?.bit ?? '-'} {hash ? `(${hash.status})` : ''}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <div className="flex justify-center text-ink-faint">
        <ArrowDown className="h-3.5 w-3.5" />
      </div>

      <section className="flex min-h-[190px] flex-1 flex-col border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <Binary className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">16-bit array</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            {Math.round(state.fillRatio * 100)}% full
          </span>
        </div>

        <div className="mt-2 grid min-h-0 flex-1 grid-cols-8 gap-1">
          {state.bits.map((bit, index) => (
            <div
              key={index}
              className={cn(
                'flex min-h-10 flex-col items-center justify-center border px-1 py-1',
                statusClass(statusByIndex.get(index), bit),
              )}
              title={`bit ${index}: ${bit}`}
            >
              <span className="text-[8px] opacity-70">{index}</span>
              <span className="font-mono text-base font-semibold">{bit}</span>
              <span className="h-3 text-[7px]">{(namesByIndex.get(index) ?? []).join(' ')}</span>
            </div>
          ))}
        </div>

        <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 border-t border-line pt-1.5 text-[11px] min-[1700px]:text-[13px] text-ink-faint">
          <span className="text-moss">emerald: match</span>
          <span className="text-ochre">amber: false-positive collision</span>
          <span className="text-signal">red: missing bit</span>
          <span className="ml-auto">added: {state.addedKeys.join(', ') || 'none'}</span>
        </div>
      </section>

      <section className="border border-line bg-panel px-2.5 py-2">
        <div className="flex items-center justify-between text-[12px] min-[1700px]:text-[14px] text-ink-soft">
          <span>Fill ratio</span>
          <span>{Math.round(state.fillRatio * 100)}%</span>
        </div>
        <div className="mt-1 h-2 overflow-hidden bg-line">
          <div
            className="h-full origin-left bg-moss transition-transform duration-200"
            style={{ transform: `scaleX(${state.fillRatio})` }}
          />
        </div>
      </section>
    </div>
  );
}
