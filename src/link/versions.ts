import { deflateSync, inflateSync, strToU8 } from 'fflate/browser';

import { DICTIONARY_1 } from './dictionary-1';

type LinkVersion = { setup: number; dictionary: Uint8Array };

export const VERSIONS: Record<string, LinkVersion> = {
  '1': { setup: 1, dictionary: strToU8(DICTIONARY_1) },
};

export const CURRENT = '1';

export const LINK_LIMITS = { code: 8 * 1024, picture: 1000, unpacked: 64 * 1024 };

const LEVELS = [4, 6, 9] as const;

export function pack(text: string, dictionary: Uint8Array) {
  const bytes = strToU8(text);
  const packed = LEVELS.map((level) => deflateSync(bytes, { level, dictionary }));

  return packed.reduce((best, next) => (next.length < best.length ? next : best));
}

export function unpack(bytes: Uint8Array, dictionary: Uint8Array) {
  const out = new Uint8Array(LINK_LIMITS.unpacked + 1);
  const unpacked = inflateSync(bytes, { out, dictionary });

  if (unpacked.length > LINK_LIMITS.unpacked) {
    return null;
  }

  return new TextDecoder('utf-8', { fatal: true }).decode(unpacked);
}
