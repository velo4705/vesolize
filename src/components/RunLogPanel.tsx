import { Check, Copy, List } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ExecutionStep } from '../types/cartridge';
import { cn } from '../utils/cn';
import { copyText } from '../utils/clipboard';

interface RunLogPanelProps {
  steps: ExecutionStep<unknown>[];
  currentIndex: number;
  code: string;
  cartridgeName: string;
  explanations?: Record<string, string>;
  explanationKeyPrefix?: string;
  onSelectStep: (index: number) => void;
}

function visibleText(text: string): string {
  return Array.from(text)
    .map((char) => {
      if (char === '\n') return '\\n';
      if (char === '\t') return '\\t';
      const code = char.charCodeAt(0);
      if (code < 32 || code === 127) return '·';
      return char;
    })
    .join('');
}

function outputDelta(steps: ExecutionStep<unknown>[], index: number): string {
  const current = steps[index]?.output ?? '';
  const previous = index > 0 ? steps[index - 1]?.output ?? '' : '';
  if (current.startsWith(previous)) return current.slice(previous.length);
  return current;
}

function tokenFor(step: ExecutionStep<unknown>, code: string): string | null {
  if (!step.activeSpan) return null;
  const from = Math.max(0, Math.min(step.activeSpan.from, code.length));
  const to = Math.max(from, Math.min(step.activeSpan.to, code.length));
  return code.slice(from, to) || null;
}

function statePreview(value: unknown): string {
  try {
    const text = JSON.stringify(value, null, 2);
    if (!text) return 'undefined';
    return text.length > 1800 ? `${text.slice(0, 1800)}\n…` : text;
  } catch {
    return 'Machine state could not be serialized.';
  }
}

function LogRow({
  step,
  index,
  current,
  code,
  delta,
  explanation,
  onSelect,
}: {
  step: ExecutionStep<unknown>;
  index: number;
  current: boolean;
  code: string;
  delta: string;
  explanation?: string;
  onSelect: () => void;
}) {
  const [stateOpen, setStateOpen] = useState(false);
  const token = tokenFor(step, code);
  const deltaText = delta ? visibleText(delta) : '';

  return (
    <div
      className={cn(
        'log-row border-b border-line px-2.5 py-2',
        current ? 'border-l-2 border-l-signal bg-signal-soft/40' : 'bg-panel',
      )}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <span
          className={cn(
            'border px-1 py-0.5 font-mono text-[9px]',
            current ? 'border-signal text-signal' : 'border-line text-ink-faint',
          )}
        >
          #{index}
        </span>
        <span
          className={cn(
            'border px-1 py-0.5 text-[8px]',
            step.error
              ? 'border-signal text-signal'
              : step.isHalted
                ? 'border-moss text-moss'
                : 'border-line text-ink-faint',
          )}
        >
          {step.error ? 'error' : step.isHalted ? 'halt' : 'step'}
        </span>
        {token && (
          <code className="max-w-40 truncate border border-blueprint/40 bg-blueprint/5 px-1 py-0.5 font-mono text-[9px] text-blueprint">
            {token}
          </code>
        )}
        {!token && <span className="text-[9px] text-ink-faint">machine tick</span>}
        <button
          type="button"
          onClick={onSelect}
          className="ml-auto border border-line px-1 py-0.5 text-[9px] text-ink-soft hover:bg-board hover:text-ink"
        >
          go to step
        </button>
        <button
          type="button"
          onClick={() => setStateOpen((open) => !open)}
          className="border border-line px-1 py-0.5 text-[9px] text-ink-soft hover:bg-board hover:text-ink"
        >
          {stateOpen ? 'hide state' : 'machine state'}
        </button>
      </div>

      <p className="mt-1 text-[11px] leading-5 text-ink">{step.narration}</p>
      {explanation && (
        <p className="mt-0.5 text-[11px] leading-5 text-ink-soft">
          <span className="text-ink-faint">learner:</span> {explanation}
        </p>
      )}

      <div className="mt-0.5 flex flex-wrap gap-x-3 text-[9px] text-ink-faint">
        <span>
          output {deltaText ? `+${delta.length}: ${deltaText.slice(0, 110)}${deltaText.length > 110 ? '…' : ''}` : 'unchanged'}
        </span>
        {step.error && <span className="text-signal">error: {step.error}</span>}
      </div>

      {stateOpen && (
        <pre className="mt-1.5 max-h-56 overflow-auto border border-line bg-paper p-2 font-mono text-[9px] leading-4 text-ink-soft">
          {statePreview(step.machineState)}
        </pre>
      )}
    </div>
  );
}

export function RunLogPanel({
  steps,
  currentIndex,
  code,
  cartridgeName,
  explanations,
  explanationKeyPrefix,
  onSelectStep,
}: RunLogPanelProps) {
  // Notes are bound to one exact trace (see App); the prefix keeps notes
  // from a different code/run out of this log and its counts.
  const prefix = explanationKeyPrefix ?? cartridgeName;
  const explanationFor = (index: number) =>
    explanations?.[`${prefix}:${index}`]?.trim() || undefined;
  const explainedCount = explanations
    ? Object.entries(explanations).filter(
        ([key, value]) =>
          key.startsWith(`${prefix}:`) && value.trim().length > 0,
      ).length
    : 0;
  const currentRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: 'nearest' });
  }, [currentIndex]);

  const copyLog = async () => {
    const lines = [
      `# Run log: ${cartridgeName}`,
      `steps: ${steps.length}`,
      '',
      ...steps.map((step, index) => {
        const token = tokenFor(step, code);
        const delta = outputDelta(steps, index);
        const explanation = explanationFor(index);
        return [
          `## Step ${index}${step.error ? ' [error]' : step.isHalted ? ' [halt]' : ''}`,
          `token: ${token ? JSON.stringify(token) : 'machine tick'}`,
          step.narration,
          explanation ? `learner explanation: ${explanation}` : '',
          `output delta: ${delta ? JSON.stringify(visibleText(delta)) : 'none'}`,
          step.error ? `error: ${step.error}` : '',
        ]
          .filter(Boolean)
          .join('\n');
      }),
    ];
    const copiedOk = await copyText(lines.join('\n\n'));
    if (copiedOk) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-center gap-2 border-b border-line px-2.5 py-1.5">
        <List className="h-3.5 w-3.5 text-ink-faint" />
        <span className="text-[11px] font-medium text-ink">Step log</span>
        <span className="text-[10px] text-ink-faint">{steps.length} entries</span>
        {explainedCount > 0 && (
          <span className="text-[10px] text-ink-faint">
            {explainedCount} explained
          </span>
        )}
        <button
          type="button"
          onClick={copyLog}
          className="ml-auto flex items-center gap-1 border border-line bg-panel px-1.5 py-0.5 text-[9px] text-ink-soft hover:bg-board hover:text-ink"
        >
          {copied ? <Check className="h-3 w-3 text-moss" /> : <Copy className="h-3 w-3" />}
          {copied ? 'copied' : 'copy log'}
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {steps.map((step, index) => (
          <div
            key={index}
            ref={index === currentIndex ? currentRef : undefined}
            className="log-row-wrap"
          >
            <LogRow
              step={step}
              index={index}
              current={index === currentIndex}
              code={code}
              delta={outputDelta(steps, index)}
              explanation={explanationFor(index)}
              onSelect={() => onSelectStep(index)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
