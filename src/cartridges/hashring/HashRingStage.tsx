import { Network } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../../utils/cn';
import type { HashRingMachineState } from './interpreter';

interface HashRingStageProps {
  state: HashRingMachineState;
  output: string;
}

function point(angle: number, radius: number) {
  const radians = (angle * Math.PI) / 180;
  return { x: 50 + Math.cos(radians) * radius, y: 50 + Math.sin(radians) * radius };
}

function arcPath(start: number, end: number, radius: number): string {
  let finish = end;
  while (finish < start) finish += 360;
  const delta = Math.max(0.5, finish - start);
  const from = point(start, radius);
  const to = point(finish, radius);
  return `M ${from.x} ${from.y} A ${radius} ${radius} 0 ${delta > 180 ? 1 : 0} 1 ${to.x} ${to.y}`;
}

export function HashRingStage({ state }: HashRingStageProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const maxLoad = Math.max(1, ...state.servers.map((server) => server.load));
  const selectedKey = state.keys.find((key) => key.key === selected) ?? null;
  const migrated = new Set(state.migrations.map((item) => item.key));

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction?.detail ?? 'Hash ring idle'}
        </span>
        <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
          {state.migrations.length} migrated
        </span>
      </div>

      <section className="flex min-h-[300px] flex-1 flex-col border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <Network className="h-3.5 w-3.5 text-ink-faint" />
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">360° hash ring</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            {state.servers.length} servers, {state.keys.length} keys
          </span>
        </div>

        <div className="mt-2 min-h-0 flex-1">
          <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
            <circle
              cx="50"
              cy="50"
              r="36"
              fill="none"
              stroke="var(--color-line)"
              strokeWidth="0.5"
              strokeDasharray="1.5 2"
            />
            <text x="50" y="6" textAnchor="middle" fontSize="3" fill="var(--color-ink-faint)">
              0°
            </text>
            <text x="97" y="51" textAnchor="end" fontSize="3" fill="var(--color-ink-faint)">
              90°
            </text>
            <text x="50" y="97" textAnchor="middle" fontSize="3" fill="var(--color-ink-faint)">
              180°
            </text>
            <text x="3" y="51" fontSize="3" fill="var(--color-ink-faint)">
              270°
            </text>

            {state.keys.map((key) => {
              if (!key.server) return null;
              const server = state.servers.find((item) => item.name === key.server);
              if (!server) return null;
              const active = selected === key.key;
              const migrating = migrated.has(key.key);
              return (
                <path
                  key={`arc-${key.key}`}
                  d={arcPath(key.angle, server.angle, 40)}
                  fill="none"
                  stroke={
                    active
                      ? 'var(--color-signal)'
                      : migrating
                        ? 'var(--color-ochre)'
                        : 'var(--color-blueprint)'
                  }
                  strokeWidth={active ? 1.1 : 0.45}
                  opacity={active ? 1 : 0.55}
                />
              );
            })}

            {state.servers.map((server) => {
              const position = point(server.angle, 36);
              return (
                <g key={server.name}>
                  <circle cx={position.x} cy={position.y} r="3.5" fill="var(--color-moss)" />
                  <text
                    x={position.x}
                    y={position.y + 1}
                    textAnchor="middle"
                    fontSize="2.5"
                    fill="var(--color-panel)"
                  >
                    {server.name.slice(-1)}
                  </text>
                  <title>{`${server.name} at ${server.angle}°`}</title>
                </g>
              );
            })}

            {state.keys.map((key) => {
              const position = point(key.angle, 44);
              const active = selected === key.key;
              return (
                <g
                  key={key.key}
                  onClick={() => setSelected(active ? null : key.key)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={position.x}
                    cy={position.y}
                    r={active ? 2 : 1.2}
                    fill={active ? 'var(--color-signal)' : 'var(--color-blueprint)'}
                  />
                  <title>{`${key.key} at ${key.angle}° maps to ${key.server ?? 'none'}`}</title>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 border-t border-line pt-1.5 text-[11px] min-[1700px]:text-[13px] text-ink-faint">
          <span className="text-moss">server hub</span>
          <span className="text-blueprint">key dot</span>
          <span className="text-ochre">migrated key</span>
          <span className="text-signal">selected</span>
          <span className="ml-auto">
            {selectedKey
              ? `${selectedKey.key}: ${selectedKey.angle}° to ${selectedKey.server ?? 'none'}`
              : 'click a key dot to inspect it'}
          </span>
        </div>
      </section>

      <section className="border border-line bg-panel p-2.5">
        <div className="flex items-center justify-between text-[12px] min-[1700px]:text-[14px] text-ink-soft">
          <span>Load distribution</span>
          <span>{state.keys.length} keys total</span>
        </div>
        <div className="mt-1.5 space-y-1">
          {state.servers.length === 0 ? (
            <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">No servers on the ring.</span>
          ) : (
            state.servers.map((server) => (
              <div key={server.name} className="flex items-center gap-2">
                <span className="w-24 shrink-0 truncate text-[11px] min-[1700px]:text-[13px] text-ink-soft">
                  {server.name}
                </span>
                <div className="h-2 flex-1 overflow-hidden bg-line">
                  <div
                    className={cn('h-full origin-left bg-moss transition-transform duration-200')}
                    style={{ transform: `scaleX(${server.load / maxLoad})` }}
                  />
                </div>
                <span className="w-6 shrink-0 text-right font-mono text-[9px] text-ink">
                  {server.load}
                </span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
