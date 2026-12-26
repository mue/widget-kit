import type { Definitions } from '#kit/setup/definitions';
import type { ReadSetup } from '#kit/setup/read';
import { decodeSetup } from './codec';
import { ShareError } from './errors';
import { LINK_LIMITS } from './versions';

export const SHARE_ADDRESS = 'https://share.muetab.com/#';

const GAPS = /[\s\u00ad\u200b-\u200f\u2060\ufeff]+/g;
const WRAPPING = /^[^\w-]+|[^\w-]+$/g;
const LONGEST_PASTE = LINK_LIMITS.code * 2;

export const shareUrl = (code: string) => `${SHARE_ADDRESS}${code}`;

function codeIn(fragment: string) {
  const route = fragment.replace(GAPS, '').replace(WRAPPING, '').split('?')[0]!;

  return route.split(/[/=]/).at(-1)!;
}

function findCodes(text: string) {
  const hash = text.lastIndexOf('#');

  if (hash === -1) {
    return [text.includes('://') ? '' : text.replace(GAPS, '').replace(WRAPPING, '')];
  }

  const fragment = text.slice(hash + 1).trim();
  const firstWord = fragment.split(GAPS)[0]!;

  return [...new Set([codeIn(firstWord), codeIn(fragment)])];
}

export function readShare(text: string, definitions?: Definitions): ReadSetup {
  if (text.length > LONGEST_PASTE) {
    throw new ShareError('too-long');
  }

  const codes = findCodes(text).filter(Boolean);
  let failure = new ShareError('empty');

  for (const code of codes) {
    try {
      return decodeSetup(code, definitions);
    } catch (error) {
      failure = error as ShareError;
    }
  }

  throw failure;
}
