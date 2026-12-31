import { isObject, own, type Values } from '#kit/shared/values';
import type { Look, SurfaceLook } from '#kit/setup/types';
import {
  alphaOf,
  BLACK,
  channelsOf,
  contrast,
  fade,
  isHex,
  mix,
  readable,
  readableOn,
  rgb,
  visibleOn,
  WHITE,
  type Channels,
} from './contrast';

export type Shade = 'light' | 'dark';

export type SketchColours = {
  glass: string;
  tint: string;
  ink: string;
  muted: string;
  edge: string;
  tile: string;
  tileInk: string;
  accent: string;
  onAccent: string;
  words: string;
  page: string;
  blur: number;
  radius: number;
  border: number;
  shadow: string;
};

const SHAPE = { blur: 15, radius: 12, border: 1, shadow: 'none', words: '#ffffff' };

const ORANGE = { accent: '#ff5c25', onAccent: '#14110f' };

const LIGHT: SketchColours = {
  ...SHAPE,
  ...ORANGE,
  glass: 'rgba(255, 255, 255, 0.7)',
  tint: '#ffffff',
  ink: '#000000',
  muted: '#333333',
  edge: '#e7e3e9',
  tile: '#ffffff',
  tileInk: '#14110f',
  page: '#ffffff',
};

const DARK: SketchColours = {
  ...SHAPE,
  ...ORANGE,
  glass: 'rgba(0, 0, 0, 0.7)',
  tint: '#000000',
  ink: '#ffffff',
  muted: '#bdbdbd',
  edge: '#484848',
  tile: '#151515',
  tileInk: '#f5f3f1',
  page: '#0a0a0a',
};

const PAGE: SketchColours = {
  ...SHAPE,
  accent: 'var(--primary)',
  onAccent: 'var(--primary-foreground)',
  glass: fade('var(--card)', 70),
  tint: 'var(--card)',
  ink: 'var(--foreground)',
  muted: 'var(--muted-foreground)',
  edge: 'var(--border)',
  tile: 'var(--card)',
  tileInk: 'var(--foreground)',
  page: 'var(--background)',
};

const accentOn = (accent: string, card: Channels) => {
  const fill = visibleOn(channelsOf(accent), card, 3);

  return { accent: rgb(fill), onAccent: readable(fill) };
};

const DEFAULT_PALETTE = { background: '#1d2433', text: '', accent: '#8ab4ff' };
const CLEAR = 4.6;
const READABLE = 4.5;
const READABLE_ON_PHOTOS = 12;

function paletteWidgets(card: Channels, ink: Channels, accent: Channels) {
  const dark = readable(card) === '#ffffff';
  const end = dark ? WHITE : BLACK;
  const mixed = mix(card, accent, dark ? 18 : 10);
  const tint = contrast(mixed, end) >= CLEAR ? mixed : card;
  const words = visibleOn(ink, tint, READABLE);

  return {
    glass: fade(rgb(tint), 70),
    tint: rgb(tint),
    ink: rgb(words),
    muted: rgb(visibleOn(mix(words, tint, 28), tint, READABLE)),
    edge: rgb(mix(tint, accent, 30)),
  };
}

function pageWords(text: string, accent: string) {
  const words = isHex(text) ? channelsOf(text) : mix(WHITE, channelsOf(accent), 22);

  return rgb(visibleOn(words, BLACK, READABLE_ON_PHOTOS));
}

function paletteColours({ palette, themeWidgets = true }: Look): SketchColours {
  const { background, text, accent } = { ...DEFAULT_PALETTE, ...palette };
  const card = channelsOf(isHex(background) ? background : DEFAULT_PALETTE.background);
  const brand = isHex(accent) ? accent : ORANGE.accent;
  const dark = readable(card) === '#ffffff';
  const ink = isHex(text) ? channelsOf(text) : mix(dark ? WHITE : BLACK, card, 8);

  return {
    ...(dark ? DARK : LIGHT),
    ...accentOn(brand, card),
    tile: rgb(card),
    tileInk: rgb(visibleOn(ink, card, READABLE)),
    page: rgb(dark ? mix(card, BLACK, 24) : card),
    ...(themeWidgets && paletteWidgets(card, ink, channelsOf(brand))),
    ...(themeWidgets && dark && { words: pageWords(text, brand) }),
  };
}

function themeColours(look: Look, shade?: Shade): SketchColours {
  const { theme, accent } = look;

  if (theme === 'custom') {
    return paletteColours(look);
  }

  const known = theme === 'light' || theme === 'dark' ? theme : shade;
  const base = known ? { light: LIGHT, dark: DARK }[known] : PAGE;

  if (!isHex(accent)) {
    return base;
  }

  const card = known === 'light' ? WHITE : channelsOf('#151515');

  return { ...base, ...accentOn(accent, card) };
}

const SHADOWS: Record<string, string> = {
  soft: '0 4px 16px rgba(0, 0, 0, 0.2)',
  strong: '0 12px 40px rgba(0, 0, 0, 0.45)',
};

const SURFACE = { opacity: 70, blur: 15, radius: 12, border: 1 };

export function withSurface(
  colours: SketchColours,
  surface: Partial<SurfaceLook> = {},
): SketchColours {
  const { background = 'glass', colour = '', borderColour = '', shadow = 'none' } = surface;
  const { opacity, blur, radius, border } = { ...SURFACE, ...surface };
  const chosen = alphaOf(colour) === null ? '' : colour;

  if (background === 'none') {
    return {
      ...colours,
      glass: 'transparent',
      tint: 'transparent',
      ink: colours.words,
      muted: fade(colours.words, 70),
      edge: 'transparent',
      blur: 0,
      border: 0,
      radius,
      shadow: 'none',
    };
  }

  const solid = background === 'solid';

  return {
    ...colours,
    glass: fade(chosen || colours.tint, solid ? 100 : opacity),
    ...(chosen && { ink: readableOn(chosen), muted: fade(readableOn(chosen), 70) }),
    edge: alphaOf(borderColour) === null ? colours.edge : borderColour,
    blur: solid ? 0 : blur,
    radius,
    border,
    shadow: SHADOWS[shadow] ?? 'none',
  };
}

export const withInk = (colours: SketchColours, colour: unknown): SketchColours => {
  return typeof colour === 'string' && alphaOf(colour) !== null
    ? { ...colours, words: colour, ink: colour, muted: fade(colour, 70) }
    : colours;
};

export function lookColours(look: Look, shade?: Shade): SketchColours {
  const theme = themeColours(look, shade);
  const plain = look.background?.enabled === false;
  const { widgetColour = '' } = look;

  const words =
    alphaOf(widgetColour) === null ? (plain ? theme.tileInk : theme.words) : widgetColour;

  return withSurface({ ...theme, words }, look.surface);
}

export function widgetColours(page: SketchColours, settings: Values): SketchColours {
  const surface = own(settings, 'surface');
  const custom = isObject(surface) && own(surface, 'custom') === true;

  return withInk(custom ? withSurface(page, surface) : page, own(settings, 'colour'));
}
