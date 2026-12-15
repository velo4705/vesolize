import * as LZStringModule from 'lz-string';

interface LZStringApi {
  compressToEncodedURIComponent(input: string): string;
  decompressFromEncodedURIComponent(input: string): string | null;
}

/**
 * lz-string ships as CommonJS. Vite exposes named exports while Node exposes a
 * default export, so normalize both shapes in one place.
 */
const moduleWithDefault = LZStringModule as unknown as LZStringApi & { default?: LZStringApi };

export const LZString: LZStringApi = moduleWithDefault.default ?? moduleWithDefault;
