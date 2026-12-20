import type { ExecutionStep, TokenSpan } from '../../types/cartridge';
import { compileMiniSqlTrace, type MiniSqlMachineState } from './interpreter';

function spanOf(match: RegExpMatchArray | null): TokenSpan | null {
  if (!match || match.index === undefined) return null;
  return { from: match.index, to: match.index + match[0].length };
}

export function compileRelationalAlgebraTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<MiniSqlMachineState>[] {
  const tableMatch = code.match(/\b(users|orders)\b/i);
  if (!tableMatch) {
    const fallback = compileMiniSqlTrace('SELECT * FROM users')[0];
    const message = 'Name a table: users or orders.';
    return [
      {
        ...fallback,
        stepIndex: 0,
        activeSpan: null,
        narration: `I can't run this relation yet: ${message}`,
        isHalted: true,
        error: message,
      },
    ];
  }

  const sigmaMatch = code.match(/σ\s*([^()|]+)|sigma\s*([^()|]+)/i);
  const piMatch = code.match(/π\s*([^()|]+)|pi\s*([^()|]+)/i);
  const condition = sigmaMatch?.[1]?.trim() ?? sigmaMatch?.[2]?.trim() ?? null;
  const columns = piMatch?.[1]?.trim() ?? piMatch?.[2]?.trim() ?? null;
  const table = tableMatch[1].toLowerCase();

  const sql = `SELECT ${columns ?? '*'} FROM ${table}${
    condition ? ` WHERE ${condition}` : ''
  }`;

  const trace = compileMiniSqlTrace(sql, '', maxSteps);
  const sigmaSpan = spanOf(code.match(/σ|sigma/i));
  const piSpan = spanOf(code.match(/π|pi/i));
  const tableSpan = spanOf(tableMatch);

  return trace.map((step) => {
    const phase = step.machineState.phase;
    const activeSpan =
      phase === 'filter'
        ? sigmaSpan
        : phase === 'project'
          ? piSpan
          : phase === 'load'
            ? tableSpan
            : null;
    return { ...step, activeSpan };
  });
}
