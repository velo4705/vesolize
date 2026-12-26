import { ArrowLeftRight, Monitor, Server } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { TcpMachineState, TcpState } from './interpreter';

interface TcpStageProps {
  state: TcpMachineState;
  output: string;
}

const STATES: TcpState[] = [
  'CLOSED',
  'LISTEN',
  'SYN_SENT',
  'SYN_RCVD',
  'ESTABLISHED',
  'FIN_WAIT_1',
  'CLOSE_WAIT',
  'LAST_ACK',
  'TIME_WAIT',
];

function StateColumn({
  title,
  state,
  active,
  tone,
}: {
  title: string;
  state: TcpState;
  active: string;
  tone: 'client' | 'server';
}) {
  return (
    <section className="flex min-h-[240px] min-w-0 flex-col border border-line bg-panel p-2">
      <div className="flex items-center gap-2 border-b border-line pb-1">
        {tone === 'client' ? (
          <Monitor className="h-3.5 w-3.5 text-ink-faint" />
        ) : (
          <Server className="h-3.5 w-3.5 text-ink-faint" />
        )}
        <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">{title}</span>
        <span
          className={cn(
            'ml-auto font-mono text-[9px]',
            tone === 'client' ? 'text-signal' : 'text-moss',
          )}
        >
          {state}
        </span>
      </div>

      <div className="mt-1 flex min-h-0 flex-1 flex-col">
        {STATES.map((item) => (
          <div
            key={item}
            className={cn(
              'flex flex-1 items-center gap-1.5 border-b border-line px-1.5 text-[11px] min-[1700px]:text-[13px] last:border-b-0',
              item === active
                ? tone === 'client'
                  ? 'bg-signal-soft text-signal'
                  : 'bg-moss/10 text-moss'
                : 'text-ink-faint',
            )}
          >
            <span
              className={cn(
                'h-1.5 w-1.5 border',
                item === active
                  ? tone === 'client'
                    ? 'border-signal bg-signal'
                    : 'border-moss bg-moss'
                  : 'border-line',
              )}
            />
            {item}
            {item === active && <span className="ml-auto text-[8px]">active</span>}
          </div>
        ))}
      </div>
    </section>
  );
}

export function TcpStage({ state }: TcpStageProps) {
  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction?.label ?? 'Network idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
        {state.dropNext && (
          <span className="border border-signal px-1.5 py-0.5 text-[11px] min-[1700px]:text-[13px] text-signal">
            next packet drops
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-5">
        {[
          ['client', state.clientState],
          ['server', state.serverState],
          ['packets', `${state.packetsSent}`],
          ['dropped', `${state.packetsDropped}`],
          ['retries', `${state.retransmits}`],
        ].map(([label, value]) => (
          <div key={label} className="bg-panel px-2 py-1.5">
            <div className="text-[11px] min-[1700px]:text-[13px] text-ink-faint">{label}</div>
            <div className="mt-0.5 truncate font-mono text-[10px] text-ink">{value}</div>
          </div>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-[minmax(0,1fr)_110px_minmax(0,1fr)]">
        <StateColumn
          title="Client"
          state={state.clientState}
          active={state.clientState}
          tone="client"
        />

        <section className="relative flex min-h-[180px] flex-col items-center border border-line bg-panel p-2 md:min-h-0">
          <div className="absolute bottom-2 left-1/2 top-2 w-px bg-line" />
          <div className="relative z-10 flex items-center gap-1 text-[11px] min-[1700px]:text-[13px] text-ink-faint">
            <ArrowLeftRight className="h-3 w-3" />
            wire
          </div>
          <div className="relative z-10 mt-2 flex min-h-0 flex-1 flex-col items-center justify-center gap-1.5 overflow-y-auto">
            {state.packets.length === 0 ? (
              <div className="border border-dashed border-line bg-panel px-2 py-3 text-center text-[11px] min-[1700px]:text-[13px] text-ink-faint">
                wire quiet
              </div>
            ) : (
              state.packets.map((packet) => (
                <div
                  key={packet.id}
                  className={cn(
                    'animate-cell-pop w-full border px-1.5 py-1 text-center',
                    packet.status === 'dropped'
                      ? 'border-signal bg-signal text-panel'
                      : packet.status === 'retransmit'
                        ? 'border-moss bg-moss/10 text-moss'
                        : 'border-blueprint bg-blueprint/10 text-blueprint',
                  )}
                >
                  <div className="flex items-center justify-center gap-1 text-[11px] min-[1700px]:text-[13px]">
                    <span>{packet.from === 'client' ? '→' : '←'}</span>
                    <span>{packet.type}</span>
                  </div>
                  {packet.payload && (
                    <div className="truncate text-[8px]">{packet.payload}</div>
                  )}
                  <div className="text-[7px] opacity-80">{packet.status}</div>
                </div>
              ))
            )}
          </div>
        </section>

        <StateColumn
          title="Server"
          state={state.serverState}
          active={state.serverState}
          tone="server"
        />
      </div>
    </div>
  );
}
