import { Database, Network } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { RaftMachineState, RaftMessageView, RaftRole } from './interpreter';

interface RaftStageProps {
  state: RaftMachineState;
  output: string;
}

const NODE_ORDER = ['N0', 'N1', 'N2', 'N3', 'N4'];

function positions(): Record<string, { x: number; y: number }> {
  return Object.fromEntries(
    NODE_ORDER.map((id, index) => {
      const angle = (-90 + index * 72) * (Math.PI / 180);
      return [id, { x: 50 + Math.cos(angle) * 37, y: 50 + Math.sin(angle) * 35 }];
    }),
  );
}

function messageColor(message: RaftMessageView): { stroke: string; marker: string } {
  if (message.dropped) return { stroke: 'var(--color-signal)', marker: 'raft-arrow-signal' };
  if (message.type === 'Vote') return { stroke: 'var(--color-moss)', marker: 'raft-arrow-moss' };
  if (message.type === 'RequestVote') return { stroke: 'var(--color-ochre)', marker: 'raft-arrow-ochre' };
  return { stroke: 'var(--color-blueprint)', marker: 'raft-arrow-blueprint' };
}

function roleClass(role: RaftRole, partitioned: boolean): string {
  if (partitioned) return 'border-signal border-dashed bg-signal-soft/30 text-signal';
  if (role === 'leader') return 'border-moss bg-moss/10 text-moss';
  if (role === 'candidate') return 'border-ochre bg-ochre/10 text-ochre';
  return 'border-line bg-paper text-ink-soft';
}

export function RaftStage({ state }: RaftStageProps) {
  const pos = positions();
  const leaderText =
    state.leaders.length === 0
      ? 'none'
      : state.leaders.length === 1
        ? state.leaders[0]
        : `${state.leaders.join(' + ')} (split)`;

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction?.label ?? 'Cluster idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
        <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">term {state.term}</span>
      </div>

      <div className="grid grid-cols-3 gap-px border border-line bg-line">
        {[
          ['leader', leaderText],
          ['term', `${state.term}`],
          ['committed', `${state.committed}`],
        ].map(([label, value]) => (
          <div key={label} className="bg-panel px-2.5 py-2">
            <div className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">{label}</div>
            <div className="mt-0.5 truncate font-mono text-[12px] min-[1700px]:text-[14px] text-ink">{value}</div>
          </div>
        ))}
      </div>

      <section className="flex min-h-[300px] flex-1 flex-col border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <Network className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Cluster topology</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">5 nodes</span>
        </div>

        <div className="relative mt-2 min-h-[240px] flex-1">
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <defs>
              {[
                ['raft-arrow-signal', 'var(--color-signal)'],
                ['raft-arrow-moss', 'var(--color-moss)'],
                ['raft-arrow-ochre', 'var(--color-ochre)'],
                ['raft-arrow-blueprint', 'var(--color-blueprint)'],
              ].map(([id, color]) => (
                <marker
                  key={id}
                  id={id}
                  viewBox="0 0 6 6"
                  refX="5"
                  refY="3"
                  markerWidth="4"
                  markerHeight="4"
                  orient="auto-start-reverse"
                >
                  <path d="M0,0 L6,3 L0,6 z" fill={color} />
                </marker>
              ))}
            </defs>

            {state.messages.map((message, index) => {
              const from = pos[message.from];
              const to = pos[message.to];
              if (!from || !to) return null;
              const color = messageColor(message);
              const mx = (from.x + to.x) / 2;
              const my = (from.y + to.y) / 2;
              const dx = to.x - from.x;
              const dy = to.y - from.y;
              const length = Math.max(1, Math.hypot(dx, dy));
              const offset = ((index % 3) - 1) * 1.8;
              const px = mx - (dy / length) * offset;
              const py = my + (dx / length) * offset;
              return (
                <g key={index}>
                  <line
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    stroke={color.stroke}
                    strokeWidth="0.7"
                    strokeDasharray={message.dropped ? '2 2' : undefined}
                    markerEnd={`url(#${color.marker})`}
                    opacity="0.8"
                  />
                  <circle cx={px} cy={py} r="1.3" fill={color.stroke} className={message.dropped ? undefined : 'animate-pulse'} />
                  {message.dropped && (
                    <g stroke={color.stroke} strokeWidth="0.7">
                      <line x1={px - 1.2} y1={py - 1.2} x2={px + 1.2} y2={py + 1.2} />
                      <line x1={px - 1.2} y1={py + 1.2} x2={px + 1.2} y2={py - 1.2} />
                    </g>
                  )}
                </g>
              );
            })}
          </svg>

          {state.nodes.map((node) => {
            const point = pos[node.id];
            return (
              <div
                key={node.id}
                className={cn(
                  'absolute z-10 w-[68px] -translate-x-1/2 -translate-y-1/2 border px-1 py-1 text-center sm:w-[82px] sm:px-1.5',
                  roleClass(node.role, node.partitioned),
                )}
                style={{ left: `${point.x}%`, top: `${point.y}%` }}
              >
                <div className="flex items-center justify-center gap-1">
                  <span className="text-[12px] min-[1700px]:text-[14px] font-semibold">{node.id}</span>
                  {node.partitioned && <span className="text-[7px]">isolated</span>}
                </div>
                <div className="truncate text-[8px]">{node.role}</div>
                <div className="flex justify-center gap-1 text-[7px]">
                  <span>t{node.term}</span>
                  <span>log {node.log.length}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-1 flex min-h-8 flex-wrap gap-1 border-t border-line pt-1.5">
          {state.messages.length === 0 ? (
            <span className="text-[11px] min-[1700px]:text-[13px] text-ink-faint">No messages on the wire.</span>
          ) : (
            state.messages.slice(0, 10).map((message, index) => (
              <span
                key={index}
                className={cn(
                  'border px-1 py-0.5 text-[8px]',
                  message.dropped
                    ? 'border-signal text-signal'
                    : message.type === 'Vote'
                      ? 'border-moss text-moss'
                      : message.type === 'RequestVote'
                        ? 'border-ochre text-ochre'
                        : 'border-blueprint text-blueprint',
                )}
              >
                {message.from} to {message.to}: {message.type}
                {message.dropped ? ' dropped' : ''}
              </span>
            ))
          )}
        </div>
      </section>

      <section className="border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <Database className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Replicated logs</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">committed entries are green</span>
        </div>

        <div className="mt-1.5 space-y-1">
          {state.nodes.map((node) => (
            <div key={node.id} className="flex items-center gap-2">
              <span className="w-6 shrink-0 text-[11px] min-[1700px]:text-[13px] text-ink-soft">{node.id}</span>
              <span className="w-14 shrink-0 truncate text-[8px] text-ink-faint">{node.role}</span>
              <div className="flex min-w-0 flex-1 gap-0.5 overflow-x-auto">
                {node.log.length === 0 ? (
                  <span className="text-[11px] min-[1700px]:text-[13px] text-ink-faint">no entries</span>
                ) : (
                  node.log.map((entry, index) => (
                    <span
                      key={`${index}-${entry}`}
                      className={cn(
                        'shrink-0 border px-1 py-0.5 font-mono text-[8px]',
                        index < node.commit
                          ? 'border-moss bg-moss/10 text-moss'
                          : 'border-line bg-paper text-ink-faint',
                      )}
                      title={entry}
                    >
                      {index}:{entry}
                    </span>
                  ))
                )}
              </div>
              <span className="shrink-0 text-[8px] text-ink-faint">c{node.commit}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
