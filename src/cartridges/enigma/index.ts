import type { LanguageCartridge } from '../../types/cartridge';
import { EnigmaStage } from './EnigmaStage';
import { compileEnigmaTrace, type EnigmaMachineState } from './interpreter';

const encryptHello = `ROTORS: I II III
POS: A A A
PLUG:
HELLO`;

const decryptHello = `ROTORS: I II III
POS: A A A
PLUG:
ILBDA`;

const notchDemo = `ROTORS: I II III
POS: A A U
PLUG:
AAAA`;

const plugDemo = `ROTORS: I II III
POS: A A A
PLUG: A-B
HELLO`;

export const enigmaCartridge: LanguageCartridge<EnigmaMachineState> = {
  id: 'enigma',
  name: 'Enigma Rotor Machine',
  category: 'low-level',
  difficulty: 'intermediate',
  featuredRank: 8,
  dsaConceptTag: 'Polyalphabetic Ciphers & Rotor Stepping',
  summary:
    'Enigma is an electromechanical polyalphabetic cipher. Each keypress steps rotors, then a letter travels through the plugboard, rotors, reflector, and back.',
  dsaTakeaway:
    'The same wiring runs in both directions, so encryption is its own inverse. Rotor stepping changes the substitution for every character, which defeats a simple frequency count.',
  cheatSheet: [
    {
      command: 'ROTORS: I II III',
      label: 'Rotor order',
      description: 'Left to right. The signal enters the rightmost rotor first.',
      trySnippet: encryptHello,
      displaySnippet: 'ROTORS: I II III',
    },
    {
      command: 'POS: A A A',
      label: 'Rotor positions',
      description: 'Starting window letters for the three rotors.',
      trySnippet: encryptHello,
      displaySnippet: 'POS: A A A',
    },
    {
      command: 'PLUG: A-B',
      label: 'Plugboard',
      description: 'Swap pairs of letters before and after the rotor path.',
      trySnippet: plugDemo,
      displaySnippet: 'PLUG: A-B',
    },
    {
      command: 'forward path',
      label: 'Plugboard to reflector',
      description: 'The signal goes right rotor, middle, left, then reflects.',
      trySnippet: encryptHello,
      displaySnippet: 'PB -> III -> II -> I -> REF',
    },
    {
      command: 'reflected path',
      label: 'Reflector back',
      description: 'The reflected signal returns through the rotors in reverse.',
      trySnippet: encryptHello,
      displaySnippet: 'REF -> I -> II -> III -> PB',
    },
    {
      command: 'notch turnover',
      label: 'Rotor stepping',
      description: 'A notch on the right rotor can step the middle rotor. The middle notch can double-step.',
      trySnippet: notchDemo,
      displaySnippet: 'POS: A A U',
    },
    {
      command: 'reciprocal',
      label: 'Encrypt equals decrypt',
      description: 'Run the ciphertext through the same settings to get the plaintext back.',
      trySnippet: decryptHello,
      displaySnippet: 'ILBDA becomes HELLO',
    },
  ],
  examples: [
    {
      id: 'encrypt-hello',
      title: 'Encrypt "HELLO" (Rotor Stepping)',
      description: 'The three rotors step before each letter. HELLO encrypts to ILBDA.',
      code: encryptHello,
    },
    {
      id: 'reciprocal',
      title: 'Reciprocal Decrypt Demo',
      description: 'ILBDA through the same settings returns HELLO.',
      code: decryptHello,
    },
    {
      id: 'notch-turnover',
      title: 'Middle-Rotor Notch Turnover',
      description: 'Starting the right rotor at U means the next turn reaches V and steps the middle rotor.',
      code: notchDemo,
    },
    {
      id: 'plugboard-effect',
      title: 'Plugboard Swap Effect',
      description: 'Adding A-B changes HELLO from ILBDA to ILADB.',
      code: plugDemo,
    },
  ],
  compileTrace: compileEnigmaTrace,
  StageComponent: EnigmaStage,
};
