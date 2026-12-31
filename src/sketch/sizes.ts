import { toNumber } from '#kit/recipe/template/convert';
import type { GroupMember } from '#kit/setup/types';
import { own } from '#kit/shared/values';

export type SketchKind = 'text' | 'card' | 'button' | 'field';

type Size = { width: number; height: number; kind: SketchKind };

const BUTTON: Size = { width: 43, height: 43, kind: 'button' };

const SIZES: Record<string, Size> = {
  search: { width: 300, height: 44, kind: 'field' },
  greeting: { width: 350, height: 56, kind: 'text' },
  time: { width: 300, height: 140, kind: 'text' },
  date: { width: 190, height: 35, kind: 'text' },
  message: { width: 260, height: 35, kind: 'text' },
  quote: { width: 490, height: 110, kind: 'text' },
  quoteInfo: { width: 170, height: 56, kind: 'card' },
  quicklinks: { width: 156, height: 30, kind: 'field' },
  weather: { width: 280, height: 164, kind: 'card' },
  notes: { width: 300, height: 168, kind: 'card' },
  todo: { width: 300, height: 200, kind: 'card' },
  countdown: { width: 300, height: 134, kind: 'card' },
  pomodoro: { width: 300, height: 124, kind: 'card' },
  news: { width: 300, height: 240, kind: 'card' },
  embed: { width: 400, height: 260, kind: 'card' },
  custom: { width: 200, height: 64, kind: 'card' },
  photoArrows: { width: 94, height: 43, kind: 'button' },
  refresh: BUTTON,
  maximise: BUTTON,
  settingsButton: BUTTON,
};

const UNKNOWN: Size = { width: 200, height: 64, kind: 'card' };

const LINK_SIZES: Record<string, Partial<Size>> = {
  card: { width: 270, height: 84 },
  tile: { width: 444, height: 102 },
  hexagon: { width: 444, height: 117 },
  metro: { width: 548, height: 102 },
  text_only: { width: 220, height: 18 },
};

const behindButton = ({ show }: Record<string, unknown>) => (show === 'button' ? BUTTON : {});

const VARIANTS: Record<string, (settings: Record<string, unknown>) => Partial<Size>> = {
  time: ({ type, worldLayout }) => {
    if (type === 'analogue') {
      return { width: 184, height: 184, kind: 'card' };
    }

    if (type === 'verticalClock') {
      return { width: 150, height: 224 };
    }

    return type === 'world' && worldLayout !== 'row'
      ? { width: 300, height: 200, kind: 'card' }
      : {};
  },
  weather: ({ type, forecast }) => {
    if ((type === 'compact' || type === 'basic') && forecast !== true) {
      return { width: 130, height: 45 };
    }

    if (type === 'sentence') {
      return { width: 440, height: 25, kind: 'text' };
    }

    return { height: 164 + (type === 'expanded' ? 170 : 0) + (forecast === true ? 134 : 0) };
  },
  countdown: ({ style }) => (style === 'plain' ? { kind: 'text', height: 104 } : {}),
  quote: ({ authorDetails }) => (authorDetails === false ? { height: 34 } : {}),
  quicklinks: ({ show, style }) => {
    return show === 'button' ? BUTTON : (lookUp(LINK_SIZES, String(style)) ?? {});
  },
  todo: behindButton,
  notes: behindButton,
};

const lookUp = <T>(table: Record<string, T>, key: string) => {
  return Object.hasOwn(table, key) ? table[key] : undefined;
};

export function sizeOf({ type, width, height, settings = {} }: GroupMember): Size {
  const usual = lookUp(SIZES, type) ?? UNKNOWN;
  const variant = lookUp(VARIANTS, type)?.(settings) ?? {};
  const size = { ...usual, ...variant };
  const scale = Math.min(4, Math.max(0.1, (toNumber(own(settings, 'zoom')) ?? 100) / 100));

  return {
    kind: size.kind,
    width: width ?? size.width * scale,
    height: height ?? size.height * scale,
  };
}
