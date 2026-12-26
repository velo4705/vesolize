import type {
  CartridgeMetadata,
  CheatSheetItem,
  ExecutionStep,
} from '../types/cartridge';

interface StepExplainerProps {
  step: ExecutionStep<unknown>;
  previousStep?: ExecutionStep<unknown>;
  code: string;
  metadata: CartridgeMetadata;
}

/** Match the source token at the active span against the cheat sheet. */
export function findCheatCommand(
  token: string,
  cheatSheet: CheatSheetItem[],
): CheatSheetItem | undefined {
  const tokenUpper = token.trim().toUpperCase();
  if (!tokenUpper) return undefined;
  return (
    cheatSheet.find((item) => item.command.trim().toUpperCase() === tokenUpper) ??
    cheatSheet.find((item) =>
      item.command.trim().toUpperCase().startsWith(tokenUpper),
    ) ??
    cheatSheet.find((item) => item.command.toUpperCase().includes(tokenUpper))
  );
}

function shortValue(value: unknown): string {
  if (value === null || value === undefined) return 'none';
  if (Array.isArray(value)) return `${value.length} item${value.length === 1 ? '' : 's'}`;
  if (typeof value === 'object') {
    const keys = Object.keys(value as Record<string, unknown>);
    return keys.length === 0 ? '{}' : `${keys.length} field${keys.length === 1 ? '' : 's'}`;
  }
  const text = String(value);
  return text.length > 42 ? `${text.slice(0, 42)}…` : text;
}

function stateChanges(previous?: ExecutionStep<unknown>, current?: ExecutionStep<unknown>) {
  if (!previous || !current) return [];
  const before = previous.machineState as Record<string, unknown> | null;
  const after = current.machineState as Record<string, unknown> | null;
  if (!before || !after) return [];
  const keys = Array.from(new Set([...Object.keys(before), ...Object.keys(after)]));
  const changes: Array<{ key: string; from: string; to: string }> = [];

  for (const key of keys) {
    const from = JSON.stringify(before[key]);
    const to = JSON.stringify(after[key]);
    if (from === to) continue;
    changes.push({ key, from: shortValue(before[key]), to: shortValue(after[key]) });
  }

  return changes.slice(0, 5);
}

export function StepExplainer({
  step,
  previousStep,
  code,
  metadata,
}: StepExplainerProps) {
  const token = step.activeSpan
    ? code.slice(step.activeSpan.from, step.activeSpan.to).trim()
    : '';
  const command = findCheatCommand(token, metadata.cheatSheet);
  const changes = stateChanges(previousStep, step);

  // Type scales with viewport width (clamp floors keep mobile sizes), so
  // text stays legible on large/high-resolution displays instead of
  // shrinking relative to the screen.
  return (
    <div className="mt-3 border-t border-line pt-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <section className="border border-line bg-paper p-3">
          <div className="text-[clamp(12px,0.3vw+10px,15px)] font-medium text-ink-faint">Active command</div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <code className="border border-blueprint bg-blueprint/5 px-2 py-1 font-mono text-[clamp(15px,0.4vw+12px,19px)] text-blueprint">
              {token || 'machine tick'}
            </code>
            {command?.label && (
              <span className="text-[clamp(14px,0.4vw+11px,17px)] text-ink-soft">{command.label}</span>
            )}
          </div>
          <p className="mt-2 text-[clamp(14px,0.5vw+10px,18px)] leading-[1.55] text-ink-faint">
            {command?.description ?? 'This step has no source token. It is a machine transition.'}
          </p>
        </section>

        <section className="border border-line bg-paper p-3">
          <div className="text-[clamp(12px,0.3vw+10px,15px)] font-medium text-ink-faint">What changed</div>
          {changes.length === 0 ? (
            <p className="mt-2 text-[clamp(14px,0.5vw+10px,18px)] leading-[1.55] text-ink-faint">
              No visible machine field changed, or this is the first step.
            </p>
          ) : (
            <div className="mt-2 space-y-1.5">
              {changes.map((change) => (
                <div key={change.key} className="flex items-center gap-1.5 text-[clamp(13px,0.4vw+10px,17px)] leading-[1.55]">
                  <span className="w-28 shrink-0 truncate text-ink-faint">{change.key}</span>
                  <span className="truncate text-ink-soft">{change.from}</span>
                  <span className="shrink-0 text-ink-faint">→</span>
                  <span className="truncate text-ink">{change.to}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="border border-moss/40 bg-moss/5 p-3">
          <div className="text-[clamp(12px,0.3vw+10px,15px)] font-medium text-moss">Concept</div>
          <div className="mt-1 text-[clamp(15px,0.4vw+12px,19px)] font-medium text-ink">{metadata.dsaConceptTag}</div>
          <p className="mt-1.5 text-[clamp(14px,0.5vw+10px,18px)] leading-[1.55] text-ink-soft">{metadata.dsaTakeaway}</p>
        </section>
      </div>
    </div>
  );
}
