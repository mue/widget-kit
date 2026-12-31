import { isColour } from '#kit/shared/safe-text';
import { getPath, isObject, sameValue, setPath, type Values } from '#kit/shared/values';
import { leavesOf } from './definitions';
import { cleanStyles } from './styles';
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

const plainColour = matches(/^(#[\da-f]{3,8}|rgba?\([\d\s.,%/]+\))?$/i);

const hexOrNothing = matches(/^(#[\da-f]{6})?$/i);

const LOOK_FIELDS: Record<string, Check> = {
  theme: oneOf('auto', 'light', 'dark', 'custom'),
  accent: hexOrNothing,
  'palette.background': hexOrNothing,
  'palette.text': hexOrNothing,
  'palette.accent': hexOrNothing,
  widgetStyle: oneOf('new', 'legacy'),
  textShadow: oneOf('new', 'old', 'none'),
  animations: flag,
  themeWidgets: flag,
  widgetSize: between(50, 200),
  'widgetFont.family': matches(/^[\p{L}\p{N} '_-]{0,60}$/u),
  'widgetFont.weight': matches(/^([1-9]00)?$/),
  'widgetFont.style': matches(/^(normal|italic|oblique)?$/),
  widgetColour: plainColour,
  'surface.background': oneOf('glass', 'solid', 'none'),
  'surface.colour': plainColour,
  'surface.opacity': between(0, 100),
  'surface.blur': between(0, 50),
  'surface.radius': between(0, 60),
  'surface.border': between(0, 10),
  'surface.borderColour': plainColour,
  'surface.shadow': oneOf('none', 'soft', 'strong'),
  'surface.padding': between(0, 80),
  'background.enabled': flag,
  'background.type': oneOf('photo_pack', 'colour', 'random_colour', 'random_gradient'),
  'background.colour': colour,
  'background.blur': between(0, 100),
  'background.brightness': between(0, 100),
  'background.filter': oneOf('none', 'grayscale', 'sepia', 'invert', 'saturate', 'contrast'),
  'background.filterAmount': between(0, 1000),
  'background.transition': flag,
  'background.photoInformation': flag,
  'background.texture': oneOf('none', 'dots', 'grid', 'lines', 'grain', 'vignette'),
  'background.textureAmount': between(0, 100),
  'background.textureSize': between(50, 300),
  'background.moving': flag,
  'background.movingSpeed': oneOf('slow', 'medium', 'fast'),
  'background.fit': oneOf('fill', 'fit'),
  'background.photoMap': flag,
  'background.mapCrosshair': flag,
  'photoInfo.zoom': between(10, 400),
  'photoInfo.layout': oneOf('card', 'compact', 'text'),
  'photoInfo.title': flag,
  'photoInfo.colour': plainColour,
  'photoInfo.font.family': matches(/^[\p{L}\p{N} '_-]{0,60}$/u),
  'photoInfo.font.weight': matches(/^([1-9]00)?$/),
  'photoInfo.font.style': matches(/^(normal|italic|oblique)?$/),
  'photoInfo.surface.custom': flag,
  'photoInfo.surface.background': oneOf('glass', 'solid', 'none'),
  'photoInfo.surface.colour': plainColour,
  'photoInfo.surface.opacity': between(0, 100),
  'photoInfo.surface.blur': between(0, 50),
  'photoInfo.surface.radius': between(0, 60),
  'photoInfo.surface.border': between(0, 10),
  'photoInfo.surface.borderColour': plainColour,
  'photoInfo.surface.shadow': oneOf('none', 'soft', 'strong'),
  'photoInfo.surface.padding': between(0, 80),
};

function readStyles(look: Values, value: unknown, drop: Drop) {
  if (value === '') {
    return;
  }

  const { styles, dropped } = cleanStyles(value);

  if (dropped.length) {
    drop('look.styles', 'unsafe');
  }

  if (styles) {
    look.styles = styles;
  }
}

export function cleanLook(value: unknown, drop: Drop, defaults?: Values): Look | undefined {
  if (!isObject(value)) {
    drop('look', 'wrong-value');
    return undefined;
  }

  const look: Values = {};

  for (const leaf of leavesOf(value)) {
    if (leaf.path === 'styles') {
      readStyles(look, leaf.value, drop);
      continue;
    }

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
