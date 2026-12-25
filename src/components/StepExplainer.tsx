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
  /** Predict mode: suppress the state diff until the learner reveals. */
  hideChanges?: boolean;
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
  hideChanges = false,
}: StepExplainerProps) {
  const token = step.activeSpan
    ? code.slice(step.activeSpan.from, step.activeSpan.to).trim()
    : '';
  const command = findCheatCommand(token, metadata.cheatSheet);
  const changes = stateChanges(previousStep, step);

  return (
    <div className="mt-2 border-t border-line pt-2">
      <div className="grid gap-2 sm:grid-cols-3">
        <section className="border border-line bg-paper p-2">
          <div className="text-[9px] text-ink-faint">Active command</div>
          <div className="mt-1 flex items-center gap-1.5">
            <code className="border border-blueprint bg-blueprint/5 px-1.5 py-0.5 font-mono text-[11px] text-blueprint">
              {token || 'machine tick'}
            </code>
            {command?.label && (
              <span className="truncate text-[10px] text-ink-soft">{command.label}</span>
            )}
          </div>
          <p className="mt-1 text-[9px] leading-4 text-ink-faint">
            {command?.description ?? 'This step has no source token. It is a machine transition.'}
          </p>
        </section>

        <section className="border border-line bg-paper p-2">
          <div className="text-[9px] text-ink-faint">What changed</div>
          {hideChanges ? (
            <p className="mt-1 text-[9px] leading-4 text-ink-faint">
              Hidden until you reveal the narration. Predict first, then check.
            </p>
          ) : changes.length === 0 ? (
            <p className="mt-1 text-[9px] leading-4 text-ink-faint">
              No visible machine field changed, or this is the first step.
            </p>
          ) : (
            <div className="mt-1 space-y-0.5">
              {changes.map((change) => (
                <div key={change.key} className="flex items-center gap-1 text-[9px]">
                  <span className="w-20 shrink-0 truncate text-ink-faint">{change.key}</span>
                  <span className="truncate text-ink-soft">{change.from}</span>
                  <span className="shrink-0 text-ink-faint">→</span>
                  <span className="truncate text-ink">{change.to}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="border border-moss/40 bg-moss/5 p-2">
          <div className="text-[9px] text-moss">Concept</div>
          <div className="mt-0.5 text-[10px] font-medium text-ink">{metadata.dsaConceptTag}</div>
          <p className="mt-1 text-[9px] leading-4 text-ink-soft">{metadata.dsaTakeaway}</p>
        </section>
      </div>
    </div>
  );
}
