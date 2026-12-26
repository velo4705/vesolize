import { Cpu, Database } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { CacheMachineState } from './interpreter';

interface CacheStageProps {
  state: CacheMachineState;
  output: string;
}

function addressBits(address: number | null, bits: number): string {
  if (address === null) return ''.padStart(bits, '-');
  return address.toString(2).padStart(bits, '0').slice(-bits);
}

export function CacheStage({ state }: CacheStageProps) {
  const binary = addressBits(state.address, 8);
  const tagBits = binary.slice(0, state.tagBits);
  const setBits = binary.slice(state.tagBits, state.tagBits + state.indexBits);
  const offsetBits = binary.slice(state.tagBits + state.indexBits);
  const hexAddress =
    state.address === null ? '--' : `0x${state.address.toString(16).toUpperCase().padStart(2, '0')}`;

  const bitCells = [
    ...tagBits.split('').map((bit) => ({ bit, kind: 'tag' })),
    ...setBits.split('').map((bit) => ({ bit, kind: 'set' })),
    ...offsetBits.split('').map((bit) => ({ bit, kind: 'offset' })),
  ];

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction?.label ?? 'Cache idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
      </div>

      <section data-stage-secondary="true" className="border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <Cpu className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Address splitter</span>
          <span className="ml-auto font-mono text-[10px] text-ink-faint">{hexAddress}</span>
        </div>

        <div className="mt-2 flex border border-line">
          {bitCells.map((cell, index) => (
            <div
              key={index}
              className={cn(
                'flex h-8 flex-1 items-center justify-center border-r border-line font-mono text-[11px] min-[1700px]:text-[13px] last:border-r-0',
                cell.kind === 'tag'
                  ? 'bg-ochre/10 text-ochre'
                  : cell.kind === 'set'
                    ? 'bg-blueprint/10 text-blueprint'
                    : 'bg-moss/10 text-moss',
              )}
            >
              {cell.bit}
            </div>
          ))}
        </div>

        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[11px] min-[1700px]:text-[13px] text-ink-faint">
          <span className="text-ochre">tag {state.tag ?? '-'} ({state.tagBits} bits)</span>
          <span className="text-blueprint">
            set {state.setIndex ?? '-'} ({state.indexBits} bits)
          </span>
          <span className="text-moss">offset {state.offset ?? '-'} ({state.offsetBits} bits)</span>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
        {[
          ['accesses', `${state.accesses}`],
          ['hits', `${state.hits}`],
          ['misses', `${state.misses}`],
          ['hit rate', `${Math.round(state.hitRate * 100)}%`],
        ].map(([label, value]) => (
          <div key={label} className="bg-panel px-2.5 py-2">
            <div className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">{label}</div>
            <div className="mt-0.5 font-mono text-[12px] min-[1700px]:text-[14px] text-ink">{value}</div>
          </div>
        ))}
      </div>

      <section className="flex min-h-[220px] flex-1 flex-col border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <Database className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Set-associative cache</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            {state.setCount} sets × {state.ways} ways
          </span>
        </div>

        <div className="mt-2 flex min-h-0 flex-1 flex-col border border-line">
          <div
            className="grid border-b border-line bg-paper text-[11px] min-[1700px]:text-[13px] text-ink-faint"
            style={{ gridTemplateColumns: `48px repeat(${state.ways}, minmax(0, 1fr))` }}
          >
            <div className="px-2 py-1.5">set</div>
            {Array.from({ length: state.ways }, (_, way) => (
              <div key={way} className="border-l border-line px-2 py-1.5">
                way {way}
              </div>
            ))}
          </div>

          <div className="flex min-h-0 flex-1 flex-col">
            {state.sets.map((set) => (
              <div
                key={set.index}
                className="grid min-h-0 flex-1 border-b border-line last:border-b-0"
                style={{ gridTemplateColumns: `48px repeat(${state.ways}, minmax(0, 1fr))` }}
              >
                <div className="flex items-center px-2 font-mono text-[11px] min-[1700px]:text-[13px] text-ink-soft">
                  {set.index}
                </div>
                {set.lines.map((line, way) => {
                  const active = state.activeSet === set.index && state.activeWay === way;
                  return (
                    <div
                      key={way}
                      className={cn(
                        'flex flex-col justify-center border-l border-line px-2 py-1 text-[12px] min-[1700px]:text-[14px]',
                        active
                          ? state.hit
                            ? 'bg-moss/10 text-moss'
                            : 'bg-signal-soft text-signal'
                          : line.valid
                            ? 'bg-paper text-ink-soft'
                            : 'bg-panel text-ink-faint',
                      )}
                    >
                      {line.valid ? (
                        <>
                          <div className="flex items-center gap-1">
                            <span className="text-[8px] text-ink-faint">tag</span>
                            <span className="text-[13px] min-[1700px]:text-[15px] text-ink">{line.tag}</span>
                            {line.dirty && (
                              <span className="ml-auto border border-current px-0.5 text-[8px]">
                                W
                              </span>
                            )}
                          </div>
                          <div className="truncate text-[11px] min-[1700px]:text-[13px]">
                            block {line.block}, age {line.age}
                          </div>
                        </>
                      ) : (
                        <span>empty</span>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {state.evicted && (
          <p className="mt-1.5 border-t border-line pt-1.5 text-[12px] min-[1700px]:text-[14px] text-signal">
            Evicted tag {state.evicted.tag} from set {state.evicted.set}, way{' '}
            {state.evicted.way}
            {state.evicted.dirty ? ' (dirty)' : ''}.
          </p>
        )}
      </section>

      <section className="border border-line bg-panel p-2.5">
        <div className="flex items-center justify-between text-[12px] min-[1700px]:text-[14px] text-ink-soft">
          <span>Hit-rate gauge</span>
          <span>{Math.round(state.hitRate * 100)}%</span>
        </div>
        <div className="mt-1.5 h-2 overflow-hidden bg-line">
          <div
            className="h-full origin-left bg-moss transition-transform duration-200"
            style={{ transform: `scaleX(${state.hitRate})` }}
          />
        </div>
        <div className="mt-1 flex justify-between text-[11px] min-[1700px]:text-[13px] text-ink-faint">
          <span>{state.hits} hits</span>
          <span>{state.misses} misses</span>
        </div>
      </section>
    </div>
  );
}
