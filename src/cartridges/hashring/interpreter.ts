import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export interface HashRingServerView {
  name: string;
  angle: number;
  load: number;
}

export interface HashRingKeyView {
  key: string;
  angle: number;
  server: string | null;
  migratedFrom: string | null;
}

export interface HashRingMigration {
  key: string;
  from: string | null;
  to: string | null;
}

export interface HashRingAction {
  id: number;
  label: string;
  detail: string;
}

export interface HashRingMachineState {
  servers: HashRingServerView[];
  keys: HashRingKeyView[];
  migrations: HashRingMigration[];
  lastAction: HashRingAction | null;
  halted: boolean;
}

function hashAngle(text: string): number {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) % 360;
}

function assignedServer(keyAngle: number, serverAngles: Array<{ name: string; angle: number }>): string | null {
  if (serverAngles.length === 0) return null;
  const sorted = [...serverAngles].sort((left, right) => left.angle - right.angle);
  return sorted.find((server) => server.angle >= keyAngle)?.name ?? sorted[0].name;
}


export function compileHashRingTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<HashRingMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const servers = new Map<string, number>();
  const keys = new Map<string, number>();
  let migrations: HashRingMigration[] = [];
  let lastAction: HashRingAction | null = null;
  let halted = false;
  let executed = 0;

  const assignments = () => {
    const list = Array.from(servers.entries()).map(([name, angle]) => ({ name, angle }));
    return new Map(
      Array.from(keys.keys()).map((key) => [
        key,
        assignedServer(keys.get(key) as number, list),
      ]),
    );
  };
  let currentAssignments = assignments();

  const snapshot = (): HashRingMachineState => {
    const loads = new Map<string, number>();
    for (const server of currentAssignments.values()) {
      if (server) loads.set(server, (loads.get(server) ?? 0) + 1);
    }
    return {
      servers: Array.from(servers.entries())
        .map(([name, angle]) => ({ name, angle, load: loads.get(name) ?? 0 }))
        .sort((left, right) => left.angle - right.angle),
      keys: Array.from(keys.entries())
        .map(([key, angle]) => ({
          key,
          angle,
          server: currentAssignments.get(key) ?? null,
          migratedFrom: migrations.find((item) => item.key === key)?.from ?? null,
        }))
        .sort((left, right) => left.angle - right.angle),
      migrations: migrations.map((item) => ({ ...item })),
      lastAction,
      halted,
    };
  };

  const steps: ExecutionStep<HashRingMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'The hash ring is empty. Servers and keys both land on angles from 0 to 359, and a key walks clockwise to the first server.',
      output: '',
      machineState: snapshot(),
    },
  ];

  const pushStep = (span: TokenSpan | null, detail: string) => {
    lastAction = { id: executed, label: 'ring', detail };
    steps.push({
      stepIndex: steps.length,
      activeSpan: span,
      narration: detail,
      output: '',
      machineState: snapshot(),
    });
    executed += 1;
  };

  const updateAssignments = (before: Map<string, string | null>) => {
    const after = assignments();
    migrations = Array.from(after.entries())
      .filter(([key, server]) => before.has(key) && before.get(key) !== server)
      .map(([key, server]) => ({ key, from: before.get(key) ?? null, to: server }));
    currentAssignments = after;
    return migrations.length;
  };

  let offset = 0;
  for (const raw of code.split('\n')) {
    const line = raw.split(';')[0].trim();
    const span = { from: offset, to: offset + raw.length };
    offset += raw.length + 1;
    if (!line || executed >= limit) continue;

    const add = line.match(/^ADD_NODE\s+"([^"]+)"$/i);
    if (add) {
      const before = new Map(currentAssignments);
      servers.set(add[1], hashAngle(add[1]));
      const moved = updateAssignments(before);
      pushStep(span, `Add ${add[1]} at ${servers.get(add[1])}°. ${moved} key${moved === 1 ? '' : 's'} migrated.`);
      continue;
    }

    const remove = line.match(/^REMOVE_NODE\s+"([^"]+)"$/i);
    if (remove) {
      const before = new Map(currentAssignments);
      servers.delete(remove[1]);
      const moved = updateAssignments(before);
      pushStep(span, `Remove ${remove[1]}. ${moved} key${moved === 1 ? '' : 's'} migrated.`);
      continue;
    }

    const put = line.match(/^PUT_KEY\s+"([^"]+)"$/i);
    if (put) {
      const before = new Map(currentAssignments);
      keys.set(put[1], hashAngle(put[1]));
      const moved = updateAssignments(before);
      const server = currentAssignments.get(put[1]);
      pushStep(
        span,
        `Put ${put[1]} at ${keys.get(put[1])}°. It maps to ${server ?? 'no server'}. ${moved ? `${moved} assignment changed.` : ''}`,
      );
      continue;
    }

    pushStep(span, `Unknown ring command "${line}".`);
  }

  if (executed >= limit) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message);
    steps[steps.length - 1] = { ...steps[steps.length - 1], isHalted: true, error: message };
    return steps;
  }

  halted = true;
  pushStep(null, 'The hash-ring script is complete.');
  steps[steps.length - 1] = { ...steps[steps.length - 1], isHalted: true };
  return steps;
}
