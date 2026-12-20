import { LZString } from './lz';

export interface SharedProgram {
  lang: string;
  subId?: string;
  code: string;
}

export function encodeShareState(state: SharedProgram): string {
  return LZString.compressToEncodedURIComponent(JSON.stringify(state));
}

export function decodeShareState(encoded: string): SharedProgram | null {
  if (!encoded) return null;

  try {
    const json = LZString.decompressFromEncodedURIComponent(encoded);
    if (!json) return null;

    const parsed: unknown = JSON.parse(json);
    if (typeof parsed !== 'object' || parsed === null) return null;

    const record = parsed as Record<string, unknown>;
    if (typeof record.lang !== 'string' || typeof record.code !== 'string') return null;

    return {
      lang: record.lang,
      subId: typeof record.subId === 'string' ? record.subId : undefined,
      code: record.code,
    };
  } catch {
    return null;
  }
}

export function shareHash(state: SharedProgram): string {
  const compressed = LZString.compressToEncodedURIComponent(state.code);
  if (state.subId) return `#v2=${state.lang}:${state.subId}:${compressed}`;
  return `#v1=${state.lang}:${compressed}`;
}

export function parseShareHash(hash: string): SharedProgram | null {
  const clean = hash.startsWith('#') ? hash.slice(1) : hash;
  if (!clean) return null;

  if (clean.startsWith('v2=')) {
    const rest = clean.slice(3);
    const first = rest.indexOf(':');
    const second = rest.indexOf(':', first + 1);
    if (first < 0 || second < 0) return null;
    const lang = rest.slice(0, first);
    const subId = rest.slice(first + 1, second);
    const code = LZString.decompressFromEncodedURIComponent(rest.slice(second + 1));
    if (!lang || !subId || code === null) return null;
    return { lang, subId, code };
  }

  if (clean.startsWith('v1=')) {
    const rest = clean.slice(3);
    const split = rest.indexOf(':');
    if (split < 0) return null;
    const lang = rest.slice(0, split);
    const code = LZString.decompressFromEncodedURIComponent(rest.slice(split + 1));
    if (!lang || code === null) return null;
    return { lang, code };
  }

  if (clean.startsWith('s=')) return decodeShareState(clean.slice(2));

  // Legacy links stored the compressed JSON directly in the hash.
  return decodeShareState(clean);
}

export function parseShareUrl(url: string): SharedProgram | null {
  const hashIndex = url.indexOf('#');
  if (hashIndex === -1) return null;
  return parseShareHash(url.slice(hashIndex));
}
