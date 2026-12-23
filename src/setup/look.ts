import { isColour } from '../shared/safe-text';
import { getPath, isObject, sameValue, setPath, type Values } from '../shared/values';
import { leavesOf } from './definitions';
import type { Drop, Look } from './types';

type Check = (value: unknown) => boolean;

const oneOf = (...choices: string[]): Check => {
  return (value) => typeof value === 'string' && choices.includes(value);
};

const between = (min: number, max: number): Check => {
  return (value) => typeof value === 'number' && value >= min && value <= max;
};

const matches = (pattern: RegExp): Check => {
  return (value) => typeof value === 'string' && pattern.test(value);
};

const flag: Check = (value) => typeof value === 'boolean';
const colour: Check = (value) => typeof value === 'string' && isColour(value);

const LOOK_FIELDS: Record<string, Check> = {
  theme: oneOf('auto', 'light', 'dark'),
  widgetStyle: oneOf('new', 'legacy'),
  textShadow: oneOf('new', 'old', 'none'),
  animations: flag,
  'widgetFont.family': matches(/^[\p{L}\p{N} '_-]{0,60}$/u),
  'widgetFont.weight': matches(/^([1-9]00)?$/),
  'widgetFont.style': matches(/^(normal|italic|oblique)?$/),
  'background.enabled': flag,
  'background.type': oneOf('photo_pack', 'colour', 'random_colour', 'random_gradient'),
  'background.colour': colour,
  'background.blur': between(0, 100),
  'background.brightness': between(0, 100),
  'background.filter': oneOf('none', 'grayscale', 'sepia', 'invert', 'saturate', 'contrast'),
  'background.filterAmount': between(0, 1000),
  'background.transition': flag,
  'background.photoInformation': flag,
};

export function cleanLook(value: unknown, drop: Drop, defaults?: Values): Look | undefined {
  if (!isObject(value)) {
    drop('look', 'wrong-value');
    return undefined;
  }

  const look: Values = {};

  for (const leaf of leavesOf(value)) {
    const check = Object.hasOwn(LOOK_FIELDS, leaf.path) ? LOOK_FIELDS[leaf.path] : undefined;

    if (!check) {
      drop(`look.${leaf.path}`, 'unknown-field');
    } else if (!check(leaf.value)) {
      drop(`look.${leaf.path}`, 'wrong-value');
    } else if (!defaults || !sameValue(getPath(defaults, leaf.path), leaf.value)) {
      setPath(look, leaf.path, leaf.value);
    }
  }

  return Object.keys(look).length ? look : undefined;
}
