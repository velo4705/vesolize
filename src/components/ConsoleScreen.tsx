import { AlertTriangle, Terminal } from 'lucide-react';
import { useEffect, useRef } from 'react';

interface ConsoleScreenProps {
  output: string;
  previousOutput: string;
  error?: string;
}

function visibleChar(char: string): string {
  if (char === '\n') return '\n';
  if (char === '\t') return '  ';
  const code = char.charCodeAt(0);
  if (code === 127) return '␡';
  if (code < 32) return String.fromCharCode(0x2400 + code);
  return char;
}

function visibleText(text: string): string {
  return Array.from(text).map(visibleChar).join('');
}

export function ConsoleScreen({ output, previousOutput, error }: ConsoleScreenProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const isPrefix = output.startsWith(previousOutput);
  const prefix = isPrefix ? previousOutput : '';
  const fresh = isPrefix ? output.slice(previousOutput.length) : output;

  useEffect(() => {
    const node = scrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [output]);

  return (
    <section
      role="region"
      aria-label="Output console"
      className="shrink-0 border-t border-line bg-console"
    >
      <div className="flex items-center gap-2 px-3 py-1.5">
        <Terminal className="h-3 w-3 text-console-text/55" />
        <span className="text-[13px] min-[1700px]:text-[15px] text-console-text/65">Output</span>
        <span className="ml-auto text-[13px] min-[1700px]:text-[15px] text-console-text/55">
          {output.length} chars
        </span>
      </div>
      {error && (
        <div className="mx-3 mb-2 flex items-start gap-2 border border-signal/50 bg-signal/15 px-2.5 py-2 text-[13px] min-[1700px]:text-[15px] text-alert-text">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span className="leading-5">{error}</span>
        </div>
      )}
      <div
        ref={scrollRef}
        aria-live="polite"
        className="h-36 overflow-y-auto px-3 pb-3 text-[clamp(21px,0.8vw+14px,30px)] leading-[1.5] text-console-text/75"
      >
        {output.length === 0 ? (
          <span className="inline-flex items-center gap-1 font-sans text-console-text/55">
            waiting for output
            <span className="animate-caret-blink font-mono text-console-text/60">▍</span>
          </span>
        ) : (
          <span className="whitespace-pre-wrap break-words font-mono">
            {visibleText(prefix)}
            <span
              key={`${output.length}-${fresh.length}`}
              className="animate-output-in bg-console-text/10 text-console-text"
            >
              {visibleText(fresh)}
            </span>
          </span>
        )}
      </div>
    </section>
  );
}
