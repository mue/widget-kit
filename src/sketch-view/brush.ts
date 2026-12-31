import type { CSSProperties } from 'react';

import type { Look } from '#kit/setup/types';
import { getPath, isObject, own, type Values } from '#kit/shared/values';
import { lookColours, widgetColours, type Shade, type SketchColours } from '#kit/sketch/colours';
import { fade } from '#kit/sketch/contrast';

import type { DrawIcon } from './icons';

export type Unit = (pixels: number) => string;

export type Brush = {
  unit: Unit;
  size: number;
  colours: SketchColours;
  weight: number;
  em: number;
  shadow: CSSProperties;
  flat: boolean;
  icon: DrawIcon;
};

const UNSET_WEIGHT = 700;

const weightOf = (font: Look['widgetFont'], fallback: number) => {
  return font?.family ? Number(font.weight) || fallback : fallback;
};

type Page = { look: Look; unit: Unit; em: number; shade?: Shade; flat: boolean; icon: DrawIcon };

export function pageBrush({ look, unit, em, shade, flat, icon }: Page): Brush {
  const { widgetFont, textShadow = 'new', widgetSize = 100 } = look;

  const shadows: Record<string, string> = {
    new: `0 0 ${unit(25)} rgba(0, 0, 0, 0.3)`,
    old: `${unit(3)} ${unit(3)} 0 rgba(17, 17, 17, 0.8)`,
  };

  return {
    unit,
    size: widgetSize / 100,
    colours: lookColours(look, shade),
    weight: weightOf(widgetFont, widgetFont?.family ? 400 : UNSET_WEIGHT),
    em,
    shadow: flat || !shadows[textShadow] ? {} : { textShadow: shadows[textShadow] },
    flat,
    icon,
  };
}

export const px = ({ unit, size }: Brush, pixels: number) => unit(pixels * size);

export const inside = (brush: Brush): Brush => {
  const { colours } = brush;

  return { ...brush, colours: { ...colours, words: colours.ink } };
};

const zoomOf = (settings: Values) => {
  const zoom = own(settings, 'zoom');

  return typeof zoom === 'number' ? Math.min(400, Math.max(10, zoom)) / 100 : 1;
};

export function widgetBrush(page: Brush, settings: Values, isButton = false): Brush {
  const font = own(settings, 'font');

  return {
    ...page,
    size: (isButton ? 1 : page.size) * zoomOf(settings),
    colours: widgetColours(page.colours, settings),
    weight: isObject(font) ? weightOf(font, page.weight) : page.weight,
  };
}

export function fontOf(settings: Values, fallback: string): CSSProperties {
  const family = getPath(settings, 'font.family');

  return typeof family === 'string' && family
    ? {
        fontFamily: `'${family.replaceAll("'", '')}', ${fallback}`,
        fontStyle: getPath(settings, 'font.style') === 'italic' ? 'italic' : 'normal',
      }
    : {};
}

export function glass(brush: Brush): CSSProperties {
  const { glass: background, ink, edge, blur, radius, border, shadow } = brush.colours;
  const { unit, flat } = brush;
  const blurred = !flat && blur ? `blur(${unit(blur)})` : undefined;

  const outline: CSSProperties = {
    boxSizing: 'border-box',
    borderWidth: unit(border),
    borderStyle: 'solid',
    borderColor: edge,
  };

  const shadows = [
    border ? `0 0 0 ${unit(border)} ${edge}` : '',
    shadow === 'none' ? '' : shadow,
  ].filter(Boolean);

  return {
    background,
    color: ink,
    borderRadius: px(brush, radius),
    ...(flat && border && outline),
    ...(!flat && shadows.length && { boxShadow: shadows.join(', ') }),
    ...(blurred && { backdropFilter: blurred, WebkitBackdropFilter: blurred }),
  };
}

export const tinted = ({ colours }: Brush, percent: number) => fade(colours.ink, percent);
