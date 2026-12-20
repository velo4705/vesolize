import type { LanguageCartridge, SubCartridge } from '../../types/cartridge';
import { CryptoStage } from './CryptoStage';
import {
  compileDiffieHellmanTrace,
  compileRsaTrace,
  type CryptoMachineState,
} from './interpreter';

const rsaBasic = 'P = 11, Q = 13, E = 7, MSG = 9';
const rsaChar = 'P = 11, Q = 13, E = 7, MSG = 72';
const rsaWeak = 'P = 3, Q = 5, E = 3, MSG = 7';
const dhBasic = 'PRIME = 23, GEN = 5, ALICE_SECRET = 6, BOB_SECRET = 15';
const dhWeak = 'PRIME = 7, GEN = 3, ALICE_SECRET = 2, BOB_SECRET = 5';

const rsaCheat: SubCartridge<CryptoMachineState>['cheatSheet'] = [
  {
    command: 'P = 11, Q = 13',
    label: 'Two primes',
    description: 'Their product is the public modulus N.',
    trySnippet: rsaBasic,
  },
  {
    command: 'E = 7',
    label: 'Public exponent',
    description: 'E must be coprime with PHI.',
    trySnippet: rsaBasic,
  },
  {
    command: 'MSG = 9',
    label: 'Message',
    description: 'A number smaller than N.',
    trySnippet: rsaBasic,
  },
  {
    command: 'N = P * Q',
    label: 'Public modulus',
    description: 'Published with E.',
    trySnippet: rsaBasic,
  },
  {
    command: 'PHI = (P-1)(Q-1)',
    label: 'Totient',
    description: 'Kept private.',
    trySnippet: rsaBasic,
  },
  {
    command: 'D = E^-1 mod PHI',
    label: 'Private exponent',
    description: 'The modular inverse of E.',
    trySnippet: rsaBasic,
  },
  {
    command: 'C = MSG^E mod N',
    label: 'Encrypt',
    description: 'The ciphertext crosses the public wire.',
    trySnippet: rsaBasic,
  },
  {
    command: 'M = C^D mod N',
    label: 'Decrypt',
    description: 'Recover the original message.',
    trySnippet: rsaBasic,
  },
];

const dhCheat: SubCartridge<CryptoMachineState>['cheatSheet'] = [
  {
    command: 'PRIME = 23, GEN = 5',
    label: 'Public parameters',
    description: 'Both sides agree on a prime and generator.',
    trySnippet: dhBasic,
  },
  {
    command: 'ALICE_SECRET = 6',
    label: 'Alice private key',
    description: 'Never leaves Alice.',
    trySnippet: dhBasic,
  },
  {
    command: 'BOB_SECRET = 15',
    label: 'Bob private key',
    description: 'Never leaves Bob.',
    trySnippet: dhBasic,
  },
  {
    command: 'A = GEN^a mod P',
    label: 'Alice public share',
    description: 'Sent across the wire.',
    trySnippet: dhBasic,
  },
  {
    command: 'B = GEN^b mod P',
    label: 'Bob public share',
    description: 'Sent across the wire.',
    trySnippet: dhBasic,
  },
  {
    command: 'S = B^a = A^b',
    label: 'Shared secret',
    description: 'Both sides arrive at the same number.',
    trySnippet: dhBasic,
  },
  {
    command: 'small prime',
    label: 'Discrete log weakness',
    description: 'Tiny primes can be brute-forced.',
    trySnippet: dhWeak,
  },
];

const rsaExamples = [
  {
    id: 'rsa-basic',
    title: 'RSA Encrypt & Decrypt (MSG = 9)',
    description: 'Build N, PHI, D, encrypt 9, then decrypt it.',
    code: rsaBasic,
  },
  {
    id: 'rsa-char',
    title: "RSA Text Character ('H' = 72)",
    description: '72 encrypts and decrypts back to 72, which is H in ASCII.',
    code: rsaChar,
  },
  {
    id: 'rsa-weak',
    title: 'Small-Prime Brute-Force Weakness',
    description: 'N = 15 factors almost instantly, so the private key is not private.',
    code: rsaWeak,
  },
];

const dhExamples = [
  {
    id: 'dh-basic',
    title: 'Diffie-Hellman Shared Secret',
    description: 'Alice and Bob exchange public shares and derive the same secret.',
    code: dhBasic,
  },
  {
    id: 'dh-weak',
    title: 'Small-Prime Brute-Force Weakness',
    description: 'With prime 7, the secret exponents are easy to guess.',
    code: dhWeak,
  },
];

export const cryptoCartridge: LanguageCartridge<CryptoMachineState> = {
  id: 'crypto',
  name: 'Public-Key Crypto',
  category: 'low-level',
  difficulty: 'intermediate',
  dsaConceptTag: 'Modular Arithmetic & Key Exchange',
  summary:
    'Public-key crypto uses one-way arithmetic. RSA multiplies two primes and exponentiates modulo N, while Diffie-Hellman exchanges public shares to derive a shared secret.',
  dsaTakeaway:
    'Factoring and discrete logarithms are easy to state and hard to reverse at scale. The same modPow primitive powers encryption, signatures, and key exchange.',
  cheatSheet: rsaCheat,
  examples: rsaExamples,
  compileTrace: compileRsaTrace,
  StageComponent: CryptoStage,
  subCartridges: [
    {
      id: 'rsa',
      name: 'RSA Encryption (Tiny Keys)',
      badge: 'Factoring',
      summary:
        'Choose two primes, publish N and E, keep PHI and D, then encrypt and decrypt with modular powers.',
      dsaTakeaway:
        'RSA security rests on factoring N being hard. Tiny keys make the whole calculation visible, and also make it trivial to break.',
      cheatSheet: rsaCheat,
      examples: rsaExamples,
    },
    {
      id: 'diffie-hellman',
      name: 'Diffie-Hellman Key Exchange',
      badge: 'Discrete log',
      summary:
        'Both sides mix a public base with a private exponent, exchange the results, and raise again to reach the same secret.',
      dsaTakeaway:
        'The shared secret never crosses the wire. An eavesdropper sees A and B but would need a discrete logarithm to recover a or b.',
      cheatSheet: dhCheat,
      examples: dhExamples,
      compileTrace: compileDiffieHellmanTrace,
    },
  ],
};
