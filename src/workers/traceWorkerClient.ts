import type { ExecutionStep } from '../types/cartridge';

interface TraceRequest {
  familyId: string;
  subId: string | null;
  code: string;
  input: string;
  maxSteps: number;
}

interface TraceResponse {
  requestId: number;
  type: 'trace' | 'fallback' | 'error';
  trace?: unknown;
  reason?: string;
  message?: string;
}

export class StaleTraceError extends Error {
  constructor(message = 'A newer trace request replaced this one.') {
    super(message);
    this.name = 'StaleTraceError';
  }
}

export class WorkerFallbackError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'WorkerFallbackError';
  }
}

interface Pending {
  resolve: (trace: ExecutionStep<unknown>[]) => void;
  reject: (error: Error) => void;
}

class TraceWorkerClient {
  private worker: Worker | null = null;
  private busy = false;
  private nextId = 1;
  private pending = new Map<number, Pending>();

  compile(request: TraceRequest): Promise<ExecutionStep<unknown>[]> {
    if (this.busy) this.reset(new StaleTraceError());
    this.ensureWorker();
    const requestId = this.nextId++;
    this.busy = true;

    return new Promise<ExecutionStep<unknown>[]>((resolve, reject) => {
      this.pending.set(requestId, { resolve, reject });
      this.worker?.postMessage({ requestId, ...request });
    });
  }

  cancel(): void {
    if (this.busy) this.reset(new StaleTraceError());
  }

  private ensureWorker(): void {
    if (this.worker) return;
    if (import.meta.env.MODE === 'portable') {
      throw new WorkerFallbackError('The portable build runs traces on the main thread.');
    }
    if (typeof Worker === 'undefined') {
      throw new WorkerFallbackError('Web Workers are not available in this browser.');
    }

    const worker = new Worker(new URL('./traceWorker.ts', import.meta.url), {
      type: 'module',
    });
    worker.onmessage = (event: MessageEvent<TraceResponse>) => {
      const message = event.data;
      const pending = this.pending.get(message.requestId);
      if (!pending) return;
      this.pending.delete(message.requestId);
      this.busy = false;

      if (message.type === 'trace') {
        pending.resolve(message.trace as ExecutionStep<unknown>[]);
      } else {
        pending.reject(
          new WorkerFallbackError(
            message.reason ?? message.message ?? 'The worker could not run this trace.',
          ),
        );
      }
    };
    worker.onerror = () => {
      this.reset(new WorkerFallbackError('The trace worker crashed.'));
    };
    this.worker = worker;
  }

  private reset(reason: Error): void {
    this.worker?.terminate();
    this.worker = null;
    this.busy = false;
    for (const pending of this.pending.values()) pending.reject(reason);
    this.pending.clear();
  }
}

export const traceWorkerClient = new TraceWorkerClient();
