import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

const FACTOR_PRIMES = [
  2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n, 41n, 43n, 47n, 53n, 59n, 61n,
  67n, 71n, 73n, 79n, 83n, 89n, 97n, 101n, 103n, 107n, 109n, 113n,
];

export interface FractranRegister {
  prime: string;
  exponent: number;
}

export interface FractranChange {
  prime: string;
  before: number;
  after: number;
}

export interface FractranAction {
  id: number;
  label: string;
  detail: string;
  changes: FractranChange[];
}

export interface FractranMachineState {
  n: string;
  registers: FractranRegister[];
  fractions: string[];
  activeFraction: number | null;
  step: number;
  lastAction: FractranAction | null;
  halted: boolean;
}

interface Fraction {
  numerator: bigint;
  denominator: bigint;
  text: string;
  span: TokenSpan;
}

function factorize(value: bigint): Map<string, number> {
  const factors = new Map<string, number>();
  let remaining = value;

  for (const prime of FACTOR_PRIMES) {
    if (remaining <= 1n) break;
    let exponent = 0;
    while (remaining % prime === 0n) {
      remaining /= prime;
      exponent += 1;
    }
    if (exponent > 0) factors.set(prime.toString(), exponent);
  }

  if (remaining > 1n) factors.set('other', (factors.get('other') ?? 0) + 1);
  return factors;
}

function powersText(registers: FractranRegister[]): string {
  return registers.map((register) => `${register.prime}^${register.exponent}`).join(' × ');
}

function parseProgram(source: string): {
  n?: bigint;
  fractions?: Fraction[];
  error?: string;
  span?: TokenSpan;
} {
  const lines = source.split('\n');
  let offset = 0;
  let n: bigint | undefined;
  const fractions: Fraction[] = [];

  for (const raw of lines) {
    const line = raw.split(';')[0];
    const nMatch = line.match(/^\s*N\s*[:=]\s*(\d+)\s*$/i);
    if (nMatch) {
      if (n !== undefined) {
        return { error: 'The N value is declared twice.', span: { from: offset, to: offset + raw.length } };
      }
      n = BigInt(nMatch[1]);
      offset += raw.length + 1;
      continue;
    }

    const fractionPattern = /(\d+)\s*\/\s*(\d+)/g;
    let match: RegExpExecArray | null;
    let consumed = false;
    while ((match = fractionPattern.exec(line)) !== null) {
      consumed = true;
      const numerator = BigInt(match[1]);
      const denominator = BigInt(match[2]);
      if (numerator <= 0n || denominator <= 0n) {
        return {
          error: 'Fractions must have positive numerators and denominators.',
          span: { from: offset + match.index, to: offset + match.index + match[0].length },
        };
      }
      fractions.push({
        numerator,
        denominator,
        text: `${match[1]}/${match[2]}`,
        span: { from: offset + match.index, to: offset + match.index + match[0].length },
      });
    }

    const leftover = line.replace(fractionPattern, '').replace(/[,\s]/g, '');
    if (leftover && !consumed) {
      return {
        error: `Unexpected "${leftover}" in the fraction list.`,
        span: { from: offset, to: offset + raw.length },
      };
    }

    offset += raw.length + 1;
  }

  if (n === undefined) return { error: 'Add a starting value like N = 72.' };
  if (fractions.length === 0) return { error: 'Add at least one fraction like 3/2.' };

  return { n, fractions };
}

function emptyState(): FractranMachineState {
  return {
    n: '0',
    registers: [],
    fractions: [],
    activeFraction: null,
    step: 0,
    lastAction: null,
    halted: false,
  };
}

export function compileFractranTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<FractranMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const parsed = parseProgram(code);

  if (parsed.error || parsed.n === undefined || !parsed.fractions) {
    return [
      {
        stepIndex: 0,
        activeSpan: parsed.span ?? null,
        narration: `I can't run this yet: ${parsed.error ?? 'unknown input error'}`,
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  const fractions = parsed.fractions;
  let n = parsed.n;
  let activeFraction: number | null = null;
  let stepCount = 0;
  let output = '';
  let halted = false;
  let lastAction: FractranAction | null = null;

  const primeSet = new Set<string>();
  for (const key of factorize(n).keys()) primeSet.add(key);
  for (const fraction of fractions) {
    for (const key of factorize(fraction.numerator).keys()) primeSet.add(key);
    for (const key of factorize(fraction.denominator).keys()) primeSet.add(key);
  }
  const registerPrimes = Array.from(primeSet).sort((left, right) => {
    if (left === 'other') return 1;
    if (right === 'other') return -1;
    return Number(left) - Number(right);
  });

  let exponents = new Map<string, number>(
    registerPrimes.map((prime) => [prime, factorize(n).get(prime) ?? 0]),
  );

  const registersFor = (map: Map<string, number>): FractranRegister[] =>
    registerPrimes.map((prime) => ({ prime, exponent: map.get(prime) ?? 0 }));

  const snapshot = (): FractranMachineState => ({
    n: n.toString(),
    registers: registersFor(exponents),
    fractions: fractions.map((fraction) => fraction.text),
    activeFraction,
    step: stepCount,
    lastAction: lastAction
      ? { ...lastAction, changes: lastAction.changes.map((change) => ({ ...change })) }
      : null,
    halted,
  });

  const steps: ExecutionStep<FractranMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration: `Start with N = ${n.toString()}, which factors as ${powersText(registersFor(exponents))}.`,
      output,
      machineState: snapshot(),
    },
  ];

  const pushStep = (
    span: TokenSpan | null,
    narration: string,
    extras: { isHalted?: boolean; error?: string } = {},
  ) => {
    steps.push({
      stepIndex: steps.length,
      activeSpan: span,
      narration,
      output,
      machineState: snapshot(),
      ...extras,
    });
  };

  while (stepCount < limit) {
    const index = fractions.findIndex((fraction) => (n * fraction.numerator) % fraction.denominator === 0n);

    if (index === -1) {
      halted = true;
      output += `N = ${n.toString()}\n`;
      lastAction = {
        id: stepCount,
        label: 'halt',
        detail: `No fraction divides N = ${n.toString()}, so the program halts.`,
        changes: [],
      };
      pushStep(null, lastAction.detail, { isHalted: true });
      break;
    }

    const fraction = fractions[index];
    const beforeMap = exponents;
    n = (n * fraction.numerator) / fraction.denominator;
    const nextMap = new Map<string, number>(
      registerPrimes.map((prime) => [prime, factorize(n).get(prime) ?? 0]),
    );
    const changes: FractranChange[] = registerPrimes
      .map((prime) => ({
        prime,
        before: beforeMap.get(prime) ?? 0,
        after: nextMap.get(prime) ?? 0,
      }))
      .filter((change) => change.before !== change.after);
    exponents = nextMap;
    activeFraction = index;
    stepCount += 1;

    const detail = `Multiply by ${fraction.text}: N = ${n.toString()}. ${powersText(registersFor(exponents))}.`;
    lastAction = {
      id: stepCount,
      label: fraction.text,
      detail,
      changes,
    };
    pushStep(fraction.span, detail);
  }

  if (!halted && stepCount >= limit) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true, error: message });
  }

  return steps;
}
