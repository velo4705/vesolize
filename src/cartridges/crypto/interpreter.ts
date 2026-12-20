import type { ExecutionStep } from '../../types/cartridge';

export type CryptoAlgorithm = 'rsa' | 'diffie-hellman';
export type CryptoOwner = 'alice' | 'bob' | 'public' | 'shared';

export interface CryptoVariableView {
  name: string;
  value: number;
  owner: CryptoOwner;
}

export interface CryptoPacketView {
  from: 'alice' | 'bob';
  to: 'alice' | 'bob' | 'public';
  label: string;
  encrypted: boolean;
}

export interface CryptoAction {
  id: number;
  label: string;
  detail: string;
}

export interface CryptoMachineState {
  algorithm: CryptoAlgorithm;
  variables: CryptoVariableView[];
  activeExpression: string | null;
  modulus: number | null;
  result: number | null;
  packets: CryptoPacketView[];
  lastAction: CryptoAction | null;
  halted: boolean;
}

function modPow(base: number, exponent: number, modulus: number): number {
  if (modulus <= 0) return 0;
  let result = 1;
  let factor = ((base % modulus) + modulus) % modulus;
  let power = Math.max(0, Math.trunc(exponent));
  while (power > 0) {
    if (power % 2 === 1) result = (result * factor) % modulus;
    factor = (factor * factor) % modulus;
    power = Math.floor(power / 2);
  }
  return result;
}

function modInverse(value: number, modulus: number): number | null {
  let a = ((value % modulus) + modulus) % modulus;
  let b = modulus;
  let x0 = 1;
  let x1 = 0;
  if (b === 1) return 0;
  while (b > 0) {
    const quotient = Math.floor(a / b);
    [a, b] = [b, a % b];
    [x0, x1] = [x1, x0 - quotient * x1];
  }
  if (a !== 1) return null;
  return ((x0 % modulus) + modulus) % modulus;
}

function gcd(a: number, b: number): number {
  let left = Math.abs(a);
  let right = Math.abs(b);
  while (right) [left, right] = [right, left % right];
  return left;
}

function readNumbers(code: string): Map<string, number> {
  const values = new Map<string, number>();
  for (const match of code.matchAll(/([A-Z_]+)\s*=\s*(-?\d+)/gi)) {
    values.set(match[1].toUpperCase(), Number(match[2]));
  }
  return values;
}

function emptyState(algorithm: CryptoAlgorithm): CryptoMachineState {
  return {
    algorithm,
    variables: [],
    activeExpression: null,
    modulus: null,
    result: null,
    packets: [],
    lastAction: null,
    halted: false,
  };
}

function compileRsa(code: string, maxSteps: number): ExecutionStep<CryptoMachineState>[] {
  const values = readNumbers(code);
  const p = values.get('P');
  const q = values.get('Q');
  const e = values.get('E');
  const msg = values.get('MSG');
  if (p === undefined || q === undefined || e === undefined || msg === undefined) {
    const message = 'RSA needs P, Q, E, and MSG. Example: P = 11, Q = 13, E = 7, MSG = 9.';
    return [
      {
        stepIndex: 0,
        activeSpan: null,
        narration: message,
        output: '',
        machineState: emptyState('rsa'),
        isHalted: true,
        error: message,
      },
    ];
  }
  if (p <= 1 || q <= 1 || e <= 1) {
    const message = 'P, Q, and E must all be greater than 1.';
    return [
      {
        stepIndex: 0,
        activeSpan: null,
        narration: message,
        output: '',
        machineState: emptyState('rsa'),
        isHalted: true,
        error: message,
      },
    ];
  }

  const n = p * q;
  const phi = (p - 1) * (q - 1);
  if (gcd(e, phi) !== 1) {
    const message = `E = ${e} is not coprime with PHI = ${phi}. Pick another E.`;
    return [
      {
        stepIndex: 0,
        activeSpan: null,
        narration: message,
        output: '',
        machineState: emptyState('rsa'),
        isHalted: true,
        error: message,
      },
    ];
  }
  const d = modInverse(e, phi);
  if (d === null) {
    const message = 'No modular inverse for D exists.';
    return [
      {
        stepIndex: 0,
        activeSpan: null,
        narration: message,
        output: '',
        machineState: emptyState('rsa'),
        isHalted: true,
        error: message,
      },
    ];
  }

  const variables = new Map<string, { value: number; owner: CryptoOwner }>([
    ['P', { value: p, owner: 'bob' }],
    ['Q', { value: q, owner: 'bob' }],
    ['E', { value: e, owner: 'public' }],
    ['MSG', { value: msg, owner: 'alice' }],
  ]);
  let activeExpression: string | null = null;
  let modulus: number | null = null;
  let result: number | null = null;
  let packets: CryptoPacketView[] = [];
  let lastAction: CryptoAction | null = null;
  let halted = false;
  let output = '';
  let executed = 0;

  const snapshot = (): CryptoMachineState => ({
    algorithm: 'rsa',
    variables: Array.from(variables.entries()).map(([name, item]) => ({
      name,
      value: item.value,
      owner: item.owner,
    })),
    activeExpression,
    modulus,
    result,
    packets: packets.map((packet) => ({ ...packet })),
    lastAction,
    halted,
  });

  const steps: ExecutionStep<CryptoMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration: `RSA starts with P=${p}, Q=${q}, E=${e}, and MSG=${msg}.`,
      output,
      machineState: snapshot(),
    },
  ];

  const pushStep = (
    detail: string,
    extras: { isHalted?: boolean } = {},
  ) => {
    lastAction = { id: executed, label: 'rsa', detail };
    steps.push({
      stepIndex: steps.length,
      activeSpan: null,
      narration: detail,
      output,
      machineState: snapshot(),
      ...extras,
    });
    executed += 1;
  };

  variables.set('N', { value: n, owner: 'public' });
  activeExpression = `N = P × Q = ${p} × ${q}`;
  modulus = n;
  result = n;
  packets = [];
  pushStep(`${activeExpression} = ${n}. This is the public modulus.`);

  variables.set('PHI', { value: phi, owner: 'bob' });
  activeExpression = `PHI = (P - 1) × (Q - 1) = ${p - 1} × ${q - 1}`;
  result = phi;
  pushStep(`${activeExpression} = ${phi}.`);

  variables.set('D', { value: d, owner: 'bob' });
  activeExpression = `D = E⁻¹ mod PHI = ${e}⁻¹ mod ${phi}`;
  result = d;
  pushStep(`${activeExpression} = ${d}. The private exponent.`);

  const cipher = modPow(msg, e, n);
  variables.set('C', { value: cipher, owner: 'public' });
  activeExpression = `C = MSG^E mod N = ${msg}^${e} mod ${n}`;
  modulus = n;
  result = cipher;
  packets = [{ from: 'alice', to: 'bob', label: `C = ${cipher}`, encrypted: true }];
  pushStep(`${activeExpression} = ${cipher}. Alice sends C across the public wire.`);

  const plain = modPow(cipher, d, n);
  variables.set('M', { value: plain, owner: 'shared' });
  activeExpression = `M = C^D mod N = ${cipher}^${d} mod ${n}`;
  modulus = n;
  result = plain;
  packets = [];
  output += `decrypted: ${plain}\n`;
  pushStep(`${activeExpression} = ${plain}. Bob recovers the message.`);

  halted = true;
  pushStep('RSA encrypt and decrypt complete.', { isHalted: true });
  void maxSteps;
  return steps;
}

function compileDiffieHellman(
  code: string,
  maxSteps: number,
): ExecutionStep<CryptoMachineState>[] {
  const values = readNumbers(code);
  const prime = values.get('PRIME');
  const generator = values.get('GEN');
  const aliceSecret = values.get('ALICE_SECRET');
  const bobSecret = values.get('BOB_SECRET');
  if (
    prime === undefined ||
    generator === undefined ||
    aliceSecret === undefined ||
    bobSecret === undefined
  ) {
    const message =
      'Diffie-Hellman needs PRIME, GEN, ALICE_SECRET, and BOB_SECRET. Example: PRIME = 23, GEN = 5, ALICE_SECRET = 6, BOB_SECRET = 15.';
    return [
      {
        stepIndex: 0,
        activeSpan: null,
        narration: message,
        output: '',
        machineState: emptyState('diffie-hellman'),
        isHalted: true,
        error: message,
      },
    ];
  }
  if (prime <= 2 || generator <= 1 || aliceSecret <= 0 || bobSecret <= 0) {
    const message = 'Choose a prime above 2, a generator above 1, and positive secrets.';
    return [
      {
        stepIndex: 0,
        activeSpan: null,
        narration: message,
        output: '',
        machineState: emptyState('diffie-hellman'),
        isHalted: true,
        error: message,
      },
    ];
  }

  const variables = new Map<string, { value: number; owner: CryptoOwner }>([
    ['PRIME', { value: prime, owner: 'public' }],
    ['GEN', { value: generator, owner: 'public' }],
    ['ALICE_SECRET', { value: aliceSecret, owner: 'alice' }],
    ['BOB_SECRET', { value: bobSecret, owner: 'bob' }],
  ]);
  let activeExpression: string | null = null;
  let modulus: number | null = prime;
  let result: number | null = null;
  let packets: CryptoPacketView[] = [];
  let lastAction: CryptoAction | null = null;
  let halted = false;
  let output = '';
  let executed = 0;

  const snapshot = (): CryptoMachineState => ({
    algorithm: 'diffie-hellman',
    variables: Array.from(variables.entries()).map(([name, item]) => ({
      name,
      value: item.value,
      owner: item.owner,
    })),
    activeExpression,
    modulus,
    result,
    packets: packets.map((packet) => ({ ...packet })),
    lastAction,
    halted,
  });

  const steps: ExecutionStep<CryptoMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration: `Diffie-Hellman starts with public PRIME=${prime} and GEN=${generator}. Alice and Bob keep their secrets private.`,
      output,
      machineState: snapshot(),
    },
  ];

  const pushStep = (detail: string, extras: { isHalted?: boolean } = {}) => {
    lastAction = { id: executed, label: 'dh', detail };
    steps.push({
      stepIndex: steps.length,
      activeSpan: null,
      narration: detail,
      output,
      machineState: snapshot(),
      ...extras,
    });
    executed += 1;
  };

  const a = modPow(generator, aliceSecret, prime);
  variables.set('A', { value: a, owner: 'public' });
  activeExpression = `A = GEN^ALICE_SECRET mod PRIME = ${generator}^${aliceSecret} mod ${prime}`;
  modulus = prime;
  result = a;
  packets = [{ from: 'alice', to: 'bob', label: `A = ${a}`, encrypted: false }];
  pushStep(`${activeExpression} = ${a}. Alice sends her public share.`);

  const b = modPow(generator, bobSecret, prime);
  variables.set('B', { value: b, owner: 'public' });
  activeExpression = `B = GEN^BOB_SECRET mod PRIME = ${generator}^${bobSecret} mod ${prime}`;
  modulus = prime;
  result = b;
  packets = [{ from: 'bob', to: 'alice', label: `B = ${b}`, encrypted: false }];
  pushStep(`${activeExpression} = ${b}. Bob sends his public share.`);

  const sharedAlice = modPow(b, aliceSecret, prime);
  variables.set('S_ALICE', { value: sharedAlice, owner: 'alice' });
  activeExpression = `S_ALICE = B^ALICE_SECRET mod PRIME = ${b}^${aliceSecret} mod ${prime}`;
  modulus = prime;
  result = sharedAlice;
  packets = [];
  pushStep(`${activeExpression} = ${sharedAlice}.`);

  const sharedBob = modPow(a, bobSecret, prime);
  variables.set('S_BOB', { value: sharedBob, owner: 'bob' });
  activeExpression = `S_BOB = A^BOB_SECRET mod PRIME = ${a}^${bobSecret} mod ${prime}`;
  modulus = prime;
  result = sharedBob;
  pushStep(`${activeExpression} = ${sharedBob}.`);

  variables.set('SHARED', { value: sharedAlice, owner: 'shared' });
  activeExpression = `SHARED = S_ALICE = S_BOB`;
  result = sharedAlice;
  output += `shared secret: ${sharedAlice}\n`;
  pushStep(
    sharedAlice === sharedBob
      ? `Both sides agree on the shared secret ${sharedAlice}.`
      : 'The shared secrets do not match, which means the arithmetic is wrong.',
  );

  halted = true;
  pushStep('Diffie-Hellman exchange complete.', { isHalted: true });
  void maxSteps;
  return steps;
}

export function compileRsaTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<CryptoMachineState>[] {
  return compileRsa(code, maxSteps);
}

export function compileDiffieHellmanTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<CryptoMachineState>[] {
  return compileDiffieHellman(code, maxSteps);
}
