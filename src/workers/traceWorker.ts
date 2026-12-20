import { loadCartridge } from '../cartridges/loaders';
import { compileWithVariant, findSubCartridge } from '../utils/cartridgeVariants';

interface TraceRequest {
  requestId: number;
  familyId: string;
  subId: string | null;
  code: string;
  input: string;
  maxSteps: number;
}

type TraceResponse =
  | { requestId: number; type: 'trace'; trace: unknown }
  | { requestId: number; type: 'fallback'; reason: string }
  | { requestId: number; type: 'error'; message: string };

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<TraceRequest>) => void) | null;
  postMessage: (message: TraceResponse) => void;
};

scope.onmessage = (event) => {
  const { requestId, familyId, subId, code, input, maxSteps } = event.data;

  void (async () => {
    try {
      const cartridge = await loadCartridge(familyId);
      const sub = findSubCartridge(cartridge, subId);
      const trace = compileWithVariant(cartridge, sub, code, input, maxSteps);
      try {
        scope.postMessage({ requestId, type: 'trace', trace });
      } catch {
        scope.postMessage({
          requestId,
          type: 'fallback',
          reason: 'The trace contains a value that cannot be cloned out of the worker.',
        });
      }
    } catch (error) {
      scope.postMessage({
        requestId,
        type: 'error',
        message: error instanceof Error ? error.message : 'The trace worker failed.',
      });
    }
  })();
};
