import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export type TcpState =
  | 'CLOSED'
  | 'LISTEN'
  | 'SYN_SENT'
  | 'SYN_RCVD'
  | 'ESTABLISHED'
  | 'FIN_WAIT_1'
  | 'CLOSE_WAIT'
  | 'LAST_ACK'
  | 'TIME_WAIT';

export type TcpPacketType = 'SYN' | 'SYN-ACK' | 'ACK' | 'FIN' | 'FIN-ACK' | 'DATA' | 'RST';

export interface TcpPacket {
  id: number;
  from: 'client' | 'server';
  type: TcpPacketType;
  payload?: string;
  status: 'sent' | 'dropped' | 'retransmit';
}

export interface TcpAction {
  id: number;
  label: string;
  detail: string;
}

export interface TcpMachineState {
  clientState: TcpState;
  serverState: TcpState;
  packets: TcpPacket[];
  dropNext: boolean;
  packetsSent: number;
  packetsDropped: number;
  retransmits: number;
  lastAction: TcpAction | null;
  halted: boolean;
}

interface TcpCommand {
  kind:
    | 'client-connect'
    | 'server-accept'
    | 'client-ack'
    | 'send'
    | 'drop-next'
    | 'client-close'
    | 'server-close'
    | 'server-refuse';
  payload?: string;
  span: TokenSpan;
}

function parseCommands(code: string): {
  commands: TcpCommand[];
  error?: string;
  span?: TokenSpan;
} {
  const commands: TcpCommand[] = [];
  let offset = 0;

  for (const raw of code.split('\n')) {
    const line = raw.split(';')[0].trim();
    const span = { from: offset, to: offset + raw.length };
    offset += raw.length + 1;
    if (!line) continue;

    if (/^CLIENT\s+CONNECT$/i.test(line)) {
      commands.push({ kind: 'client-connect', span });
    } else if (/^SERVER\s+ACCEPT$/i.test(line)) {
      commands.push({ kind: 'server-accept', span });
    } else if (/^CLIENT\s+ACK$/i.test(line)) {
      commands.push({ kind: 'client-ack', span });
    } else if (/^DROP\s+NEXT$/i.test(line)) {
      commands.push({ kind: 'drop-next', span });
    } else if (/^CLIENT\s+CLOSE$/i.test(line)) {
      commands.push({ kind: 'client-close', span });
    } else if (/^SERVER\s+CLOSE$/i.test(line)) {
      commands.push({ kind: 'server-close', span });
    } else if (/^SERVER\s+REFUSE$/i.test(line)) {
      commands.push({ kind: 'server-refuse', span });
    } else {
      const send = line.match(/^SEND\s+"([^"]*)"$/i);
      if (send) commands.push({ kind: 'send', payload: send[1], span });
      else return { commands, error: `Unknown network event "${line}".`, span };
    }
  }

  return { commands };
}

function emptyState(): TcpMachineState {
  return {
    clientState: 'CLOSED',
    serverState: 'LISTEN',
    packets: [],
    dropNext: false,
    packetsSent: 0,
    packetsDropped: 0,
    retransmits: 0,
    lastAction: null,
    halted: false,
  };
}

export function compileTcpTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<TcpMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const parsed = parseCommands(code);

  if (parsed.error) {
    return [
      {
        stepIndex: 0,
        activeSpan: parsed.span ?? null,
        narration: `I can't run this network script yet: ${parsed.error}`,
        output: '',
        machineState: emptyState(),
        isHalted: true,
        error: parsed.error,
      },
    ];
  }

  let clientState: TcpState = 'CLOSED';
  let serverState: TcpState = 'LISTEN';
  let packets: TcpPacket[] = [];
  let dropNext = false;
  let packetsSent = 0;
  let packetsDropped = 0;
  let retransmits = 0;
  let packetId = 0;
  let output = '';
  let lastAction: TcpAction | null = null;
  let halted = false;
  let executed = 0;

  const snapshot = (): TcpMachineState => ({
    clientState,
    serverState,
    packets: packets.map((packet) => ({ ...packet })),
    dropNext,
    packetsSent,
    packetsDropped,
    retransmits,
    lastAction,
    halted,
  });

  const steps: ExecutionStep<TcpMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'The client starts CLOSED and the server is LISTENing. Each event sends a packet and updates one or both state machines.',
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
    executed += 1;
  };

  const emitPacket = (
    from: 'client' | 'server',
    type: TcpPacketType,
    payload?: string,
  ): string => {
    packets = [];
    packetId += 1;
    if (dropNext) {
      packets.push({ id: packetId, from, type, payload, status: 'dropped' });
      packetsDropped += 1;
      packetId += 1;
      packets.push({ id: packetId, from, type, payload, status: 'retransmit' });
      retransmits += 1;
      packetsSent += 2;
      dropNext = false;
      return ` ${type} was dropped, then retransmitted after the timeout.`;
    }

    packets.push({ id: packetId, from, type, payload, status: 'sent' });
    packetsSent += 1;
    return ` ${type} travels ${from === 'client' ? 'client to server' : 'server to client'}.`;
  };

  for (const command of parsed.commands) {
    if (executed >= limit) break;
    let narration = '';
    let error: string | undefined;

    if (command.kind === 'drop-next') {
      dropNext = true;
      packets = [];
      narration = 'The next packet will be dropped. A timeout will trigger a retransmission.';
    } else if (command.kind === 'client-connect') {
      if (clientState !== 'CLOSED') {
        error = `CLIENT CONNECT needs the client to be CLOSED, but it is ${clientState}.`;
      } else {
        clientState = 'SYN_SENT';
        narration = 'Client sends SYN.' + emitPacket('client', 'SYN');
      }
    } else if (command.kind === 'server-accept') {
      if (serverState !== 'LISTEN') {
        error = `SERVER ACCEPT needs the server to be LISTEN, but it is ${serverState}.`;
      } else {
        serverState = 'SYN_RCVD';
        narration = 'Server replies SYN-ACK.' + emitPacket('server', 'SYN-ACK');
      }
    } else if (command.kind === 'client-ack') {
      if (clientState === 'SYN_SENT' && serverState === 'SYN_RCVD') {
        clientState = 'ESTABLISHED';
        serverState = 'ESTABLISHED';
        narration = 'Client acknowledges. Both sides are ESTABLISHED.' + emitPacket('client', 'ACK');
      } else if (clientState === 'TIME_WAIT' && serverState === 'LAST_ACK') {
        serverState = 'CLOSED';
        narration = 'Client acknowledges the server FIN. Server is CLOSED, client waits in TIME_WAIT.' + emitPacket('client', 'ACK');
      } else {
        error = `CLIENT ACK does not fit ${clientState} and ${serverState}.`;
      }
    } else if (command.kind === 'send') {
      if (clientState !== 'ESTABLISHED' || serverState !== 'ESTABLISHED') {
        error = 'SEND needs both sides in ESTABLISHED.';
      } else {
        narration = `Client sends "${command.payload}".` + emitPacket('client', 'DATA', command.payload);
        output += `server received: ${command.payload}\n`;
      }
    } else if (command.kind === 'client-close') {
      if (clientState !== 'ESTABLISHED') {
        error = `CLIENT CLOSE needs the client to be ESTABLISHED, but it is ${clientState}.`;
      } else {
        clientState = 'FIN_WAIT_1';
        serverState = 'CLOSE_WAIT';
        narration = 'Client sends FIN. It enters FIN_WAIT_1 while the server is CLOSE_WAIT.' + emitPacket('client', 'FIN');
      }
    } else if (command.kind === 'server-close') {
      if (serverState !== 'CLOSE_WAIT') {
        error = `SERVER CLOSE needs the server to be CLOSE_WAIT, but it is ${serverState}.`;
      } else {
        serverState = 'LAST_ACK';
        clientState = 'TIME_WAIT';
        narration = 'Server sends FIN. It enters LAST_ACK and the client enters TIME_WAIT.' + emitPacket('server', 'FIN-ACK');
      }
    } else {
      if (serverState !== 'LISTEN') {
        error = `SERVER REFUSE needs the server to be LISTEN, but it is ${serverState}.`;
      } else {
        clientState = 'CLOSED';
        narration = 'Server refuses the connection with RST. The client returns to CLOSED.' + emitPacket('server', 'RST');
      }
    }

    lastAction = {
      id: executed,
      label: command.kind,
      detail: error ?? narration,
    };
    pushStep(command.span, narration, error ? { isHalted: true, error } : {});
    if (error) return steps;
  }

  if (executed >= limit) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true, error: message });
    return steps;
  }

  halted = true;
  packets = [];
  pushStep(
    null,
    `Script complete. Client is ${clientState}, server is ${serverState}.`,
    { isHalted: true },
  );
  return steps;
}
