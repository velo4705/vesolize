import type { LanguageCartridge } from '../../types/cartridge';
import { TcpStage } from './TcpStage';
import { compileTcpTrace, type TcpMachineState } from './interpreter';

const handshake = `CLIENT CONNECT
SERVER ACCEPT
CLIENT ACK
SEND "HELLO"`;

const teardown = `CLIENT CONNECT
SERVER ACCEPT
CLIENT ACK
CLIENT CLOSE
SERVER CLOSE
CLIENT ACK`;

const loss = `CLIENT CONNECT
SERVER ACCEPT
DROP NEXT
CLIENT ACK
SEND "RETRY"`;

const refused = `CLIENT CONNECT
SERVER REFUSE`;

export const tcpCartridge: LanguageCartridge<TcpMachineState> = {
  id: 'tcp',
  name: 'TCP State Machine',
  category: 'low-level',
  difficulty: 'beginner',
  featuredRank: 11,
  dsaConceptTag: 'Network Automata & Handshakes',
  summary:
    'TCP is a two-sided state machine connected by packets. Each event moves the client or server state and puts a packet on the wire.',
  dsaTakeaway:
    'Handshakes, teardown, and retransmission are all state transitions driven by messages. Modeling both endpoints as automata makes loss and timing visible.',
  cheatSheet: [
    {
      command: 'CLIENT CONNECT',
      label: 'Send SYN',
      description: 'The client leaves CLOSED and enters SYN_SENT.',
      trySnippet: handshake,
      displaySnippet: 'CLIENT CONNECT',
    },
    {
      command: 'SERVER ACCEPT',
      label: 'Send SYN-ACK',
      description: 'A listening server acknowledges the SYN and enters SYN_RCVD.',
      trySnippet: handshake,
      displaySnippet: 'SERVER ACCEPT',
    },
    {
      command: 'CLIENT ACK',
      label: 'Finish the handshake',
      description: 'Both sides move to ESTABLISHED.',
      trySnippet: handshake,
      displaySnippet: 'CLIENT ACK',
    },
    {
      command: 'SEND "HELLO"',
      label: 'Send data',
      description: 'A data packet crosses the wire once both sides are established.',
      trySnippet: handshake,
      displaySnippet: 'SEND "HELLO"',
    },
    {
      command: 'DROP NEXT',
      label: 'Lose a packet',
      description: 'The next packet is dropped, then retransmitted after a timeout.',
      trySnippet: loss,
      displaySnippet: 'DROP NEXT',
    },
    {
      command: 'CLIENT CLOSE',
      label: 'Send FIN',
      description: 'The client enters FIN_WAIT_1 and the server enters CLOSE_WAIT.',
      trySnippet: teardown,
      displaySnippet: 'CLIENT CLOSE',
    },
    {
      command: 'SERVER CLOSE',
      label: 'Server FIN',
      description: 'The server enters LAST_ACK and the client enters TIME_WAIT.',
      trySnippet: teardown,
      displaySnippet: 'SERVER CLOSE',
    },
    {
      command: 'SERVER REFUSE',
      label: 'Send RST',
      description: 'A refusal resets the connection and returns the client to CLOSED.',
      trySnippet: refused,
      displaySnippet: 'SERVER REFUSE',
    },
  ],
  examples: [
    {
      id: 'handshake-data',
      title: '3-Way Handshake & Data',
      description: 'SYN, SYN-ACK, ACK, then a data packet.',
      code: handshake,
    },
    {
      id: 'teardown',
      title: 'Graceful 4-Way Teardown',
      description: 'FIN from the client, FIN from the server, then the final ACK.',
      code: teardown,
    },
    {
      id: 'packet-loss',
      title: 'Simulated Packet Loss & Retransmit',
      description: 'DROP NEXT makes the ACK vanish, then the timeout retry sends it again.',
      code: loss,
    },
    {
      id: 'refused',
      title: 'Connection Refused (RST)',
      description: 'The server refuses with RST, so the client returns to CLOSED.',
      code: refused,
    },
  ],
  compileTrace: compileTcpTrace,
  StageComponent: TcpStage,
};
