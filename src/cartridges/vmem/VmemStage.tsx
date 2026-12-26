import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { VmemMachineState } from './interpreter';

interface VmemStageProps {
  state: VmemMachineState;
  output: string;
}

function bits(value: number | null, count: number): string {
  if (value === null) return ''.padStart(count, '-');
  return value.toString(2).padStart(count, '0').slice(-count);
}

function Panel({
  title,
  active,
  children,
  meta,
}: {
  title: string;
  active: boolean;
  children: ReactNode;
  meta?: string;
}) {
  return (
    <section
      className={cn(
        'flex min-h-[180px] min-w-0 flex-col border bg-panel p-2',
        active ? 'border-signal' : 'border-line',
      )}
    >
      <div className="flex items-center gap-1 border-b border-line pb-1 text-[12px] min-[1700px]:text-[14px] text-ink-soft">
        <span className="font-medium text-ink">{title}</span>
        {meta && <span className="ml-auto text-[11px] min-[1700px]:text-[13px] text-ink-faint">{meta}</span>}
      </div>
      <div className="mt-1.5 min-h-0 flex-1 overflow-y-auto">{children}</div>
    </section>
  );
}

export function VmemStage({ state }: VmemStageProps) {
  const virtualBits = bits(state.address, 12);
  const vpnBits = virtualBits.slice(0, 4);
  const offsetBits = virtualBits.slice(4);
  const tlbRate = state.accesses === 0 ? 0 : state.tlbHits / state.accesses;
  const activeSet = state.activeStage;

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction?.label ?? 'Memory system idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
      </div>

      <section className="border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Address splitter</span>
          <span className="ml-auto font-mono text-[10px] text-ink-faint">
            {state.address === null
              ? '--'
              : `0x${state.address.toString(16).toUpperCase().padStart(3, '0')}`}
          </span>
        </div>
        <div className="mt-2 flex border border-line">
          {virtualBits.split('').map((bit, index) => (
            <div
              key={index}
              className={cn(
                'flex h-7 flex-1 items-center justify-center border-r border-line font-mono text-[10px] last:border-r-0',
                index < 4
                  ? 'bg-ochre/10 text-ochre'
                  : 'bg-blueprint/10 text-blueprint',
              )}
            >
              {bit}
            </div>
          ))}
        </div>
        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[11px] min-[1700px]:text-[13px] text-ink-faint">
          <span className="text-ochre">VPN {state.virtualPage ?? '-'} ({vpnBits})</span>
          <span className="text-blueprint">
            offset {state.offset ?? '-'} ({offsetBits})
          </span>
          <span className="ml-auto">
            physical {state.physicalAddress === null ? '-' : `0x${state.physicalAddress.toString(16).toUpperCase().padStart(3, '0')}`}
          </span>
        </div>
      </section>

      <section className="border border-line bg-panel p-2.5">
        <div className="flex items-center justify-between text-[12px] min-[1700px]:text-[14px] text-ink-soft">
          <span>TLB hit rate</span>
          <span>{Math.round(tlbRate * 100)}%</span>
        </div>
        <div className="mt-1.5 h-2 overflow-hidden bg-line">
          <div
            className="h-full origin-left bg-moss transition-transform duration-200"
            style={{ transform: `scaleX(${tlbRate})` }}
          />
        </div>
        <div className="mt-1 flex flex-wrap justify-between gap-x-3 text-[11px] min-[1700px]:text-[13px] text-ink-faint">
          <span>{state.tlbHits} TLB hits</span>
          <span>{state.tlbMisses} TLB misses</span>
          <span>{state.pageFaults} page faults</span>
          <span>{state.accesses} accesses</span>
        </div>
      </section>

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-1.5 md:grid-cols-[minmax(0,0.8fr)_auto_minmax(0,1.1fr)_auto_minmax(0,1fr)]">
        <Panel
          title="TLB"
          active={activeSet === 'tlb'}
          meta={`${state.tlb.filter((entry) => entry.virtualPage !== null).length}/2`}
        >
          <div className="space-y-1">
            {state.tlb.map((entry) => {
              const active =
                state.tlbHit === true && entry.virtualPage === state.virtualPage;
              return (
                <div
                  key={entry.index}
                  className={cn(
                    'border px-1.5 py-1 text-[11px] min-[1700px]:text-[13px]',
                    active
                      ? 'border-moss bg-moss/10 text-moss'
                      : entry.virtualPage === null
                        ? 'border-line text-ink-faint'
                        : 'border-line bg-paper text-ink-soft',
                  )}
                >
                  <div className="flex justify-between">
                    <span>entry {entry.index}</span>
                    <span>age {entry.age}</span>
                  </div>
                  {entry.virtualPage === null ? (
                    <div>empty</div>
                  ) : (
                    <div>
                      VPN {entry.virtualPage} to F{entry.frame}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Panel>

        <div className="flex items-center justify-center">
          <ArrowRight
            className={cn(
              'h-4 w-4 rotate-90 md:rotate-0',
              activeSet === 'page-table' ? 'text-signal' : 'text-ink-faint',
            )}
          />
        </div>

        <Panel
          title="Page table"
          active={activeSet === 'page-table'}
          meta={`${state.pageTable.filter((entry) => entry.valid).length}/16 valid`}
        >
          <div className="grid grid-cols-2 gap-1">
            {state.pageTable.map((entry) => {
              const current = entry.virtualPage === state.virtualPage;
              return (
                <div
                  key={entry.virtualPage}
                  className={cn(
                    'border px-1 py-0.5 font-mono text-[8px]',
                    current && state.pageFault
                      ? 'border-signal bg-signal-soft text-signal'
                      : entry.valid
                        ? 'border-line bg-paper text-ink-soft'
                        : 'border-line text-ink-faint',
                  )}
                >
                  <div className="flex justify-between">
                    <span>{entry.virtualPage}</span>
                    <span>{entry.valid ? 'V' : '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{entry.frame === null ? '-' : `F${entry.frame}`}</span>
                    <span>{entry.dirty ? 'D' : ''}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>

        <div className="flex items-center justify-center">
          <ArrowRight
            className={cn(
              'h-4 w-4 rotate-90 md:rotate-0',
              activeSet === 'memory' || activeSet === 'disk'
                ? 'text-signal'
                : 'text-ink-faint',
            )}
          />
        </div>

        <Panel
          title="RAM + disk"
          active={activeSet === 'memory' || activeSet === 'disk'}
          meta={`${state.frames.filter((frame) => frame.virtualPage !== null).length}/4 frames`}
        >
          <div className="space-y-1">
            {state.frames.map((frame) => (
              <div
                key={frame.frame}
                className={cn(
                  'border px-1.5 py-1 text-[11px] min-[1700px]:text-[13px]',
                  state.evictedFrame === frame.frame
                    ? 'border-signal bg-signal-soft text-signal'
                    : frame.virtualPage === null
                      ? 'border-line text-ink-faint'
                      : 'border-line bg-paper text-ink-soft',
                )}
              >
                <div className="flex justify-between">
                  <span>frame {frame.frame}</span>
                  <span>age {frame.age}</span>
                </div>
                {frame.virtualPage === null ? (
                  <div>free</div>
                ) : (
                  <div>
                    VPN {frame.virtualPage}
                    {frame.dirty ? ', dirty' : ''}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div data-stage-secondary="true" className="mt-2 border-t border-line pt-1">
            <div className="text-[11px] min-[1700px]:text-[13px] text-ink-faint">Disk swap</div>
            <div className="mt-1 flex flex-wrap gap-1">
              {state.disk.length === 0 ? (
                <span className="text-[11px] min-[1700px]:text-[13px] text-ink-faint">No swapped pages.</span>
              ) : (
                state.disk.map((page) => (
                  <span
                    key={page}
                    className="border border-line bg-paper px-1 py-0.5 text-[8px] text-ink-soft"
                  >
                    VPN {page}
                  </span>
                ))
              )}
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}
