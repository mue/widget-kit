import type { Setup } from '#kit/setup/types';
import { pictureSetup } from '#kit/sketch/picture';
import { decodeSetup, encodeSetup } from './codec';
import { ShareError } from './errors';
import { LINK_LIMITS } from './versions';

export function pictureCode(setup: Setup) {
  const picture = pictureSetup(setup);

  if (!picture.look && !picture.widgets) {
    return '';
  }

  const code = encodeSetup(picture);

  return code.length > LINK_LIMITS.picture ? '' : code;
}

export function readPicture(code: string): Setup {
  if (code.length > LINK_LIMITS.picture) {
    throw new ShareError('too-long');
  }

  return pictureSetup(decodeSetup(code).setup);
}
