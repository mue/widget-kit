import type { Look } from '#kit/setup/types';

export type Backdrop = { photo: boolean; background: string; filter: string; blur: number };

const NEUTRAL: Record<string, number> = {
  grayscale: 0,
  sepia: 0,
  invert: 0,
  saturate: 100,
  contrast: 100,
};

const PAINTS: Record<string, string> = {
  random_colour: 'linear-gradient(135deg, #7a5bb5, #6a4aa8)',
  random_gradient: 'linear-gradient(135deg, #ffb032, #dd3b67)',
};

export function backdropOf({ background = {} }: Look): Backdrop {
  const { type = 'photo_pack', colour = '#000000' } = background;
  const { blur = 0, brightness = 90, filter = 'none', filterAmount } = background;

  if (background.enabled === false) {
    return { photo: false, background: '', filter: '', blur: 0 };
  }

  const photo = type === 'photo_pack';
  const amount = Object.hasOwn(NEUTRAL, filter) ? (filterAmount ?? NEUTRAL[filter]) : null;

  const effects = [
    brightness === 100 ? '' : `brightness(${brightness}%)`,
    amount === null ? '' : `${filter}(${amount}%)`,
  ];

  return {
    photo,
    background: photo ? '' : Object.hasOwn(PAINTS, type) ? PAINTS[type]! : colour,
    filter: photo ? effects.filter(Boolean).join(' ') : '',
    blur: photo ? blur : 0,
  };
}
