import { LZString } from './lz';

export interface SharedProgram {
  lang: string;
  code: string;
}

const SHARE_PREFIX = '#s=';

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

    return { lang: record.lang, code: record.code };
  } catch {
    return null;
  }
}

export function shareHash(state: SharedProgram): string {
  return `${SHARE_PREFIX}${encodeShareState(state)}`;
}

export function parseShareHash(hash: string): SharedProgram | null {
  const clean = hash.startsWith('#') ? hash.slice(1) : hash;
  if (!clean) return null;

  const encoded = clean.startsWith('s=') ? clean.slice(2) : clean;
  return decodeShareState(encoded);
}

export function parseShareUrl(url: string): SharedProgram | null {
  const hashIndex = url.indexOf('#');
  if (hashIndex === -1) return null;
  return parseShareHash(url.slice(hashIndex));
}
