import type { Definitions } from '#kit/setup/definitions';
import { readSetup, type ReadSetup } from '#kit/setup/read';
import type { Setup } from '#kit/setup/types';
import { fromBase64Url, toBase64Url } from './base64url';
import { fromCompact, toCompact } from './compact';
import { ShareError } from './errors';
import { CURRENT, LINK_LIMITS, pack, unpack, VERSIONS } from './versions';

const CODE = /^[\w-]+$/;

export function encodeSetup(setup: Setup) {
  const text = toCompact(readSetup(setup).setup);
  const code = `${CURRENT}${toBase64Url(pack(text, VERSIONS[CURRENT]!.dictionary))}`;

  if (
    code.length > LINK_LIMITS.code ||
    new TextEncoder().encode(text).length > LINK_LIMITS.unpacked
  ) {
    throw new ShareError('too-big');
  }

  return code;
}

function versionOf(code: string) {
  const version = Object.hasOwn(VERSIONS, code.charAt(0)) ? VERSIONS[code.charAt(0)] : undefined;

  if (!version) {
    throw new ShareError(/^\d/.test(code) ? 'newer' : 'not-a-link');
  }

  return version;
}

function unpackCode(code: string): unknown {
  const { setup, dictionary } = versionOf(code);

  try {
    const text = unpack(fromBase64Url(code.slice(1)), dictionary);

    return text === null ? null : fromCompact(text, setup);
  } catch {
    return null;
  }
}

export function decodeSetup(code: string, definitions?: Definitions): ReadSetup {
  if (code.length > LINK_LIMITS.code) {
    throw new ShareError('too-long');
  }

  if (!CODE.test(code)) {
    throw new ShareError('not-a-link');
  }

  const value = unpackCode(code);

  if (value === null) {
    throw new ShareError('broken');
  }

  return readSetup(value, definitions);
}
