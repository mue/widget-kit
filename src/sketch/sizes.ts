import { toNumber } from '#kit/recipe/template/convert';
import type { GroupMember } from '#kit/setup/types';
import { own } from '#kit/shared/values';

export type SketchKind = 'text' | 'card' | 'button' | 'field';

type Size = { width: number; height: number; kind: SketchKind };

const BUTTON: Size = { width: 43, height: 43, kind: 'button' };

const SIZES: Record<string, Size> = {
  search: { width: 320, height: 44, kind: 'field' },
  greeting: { width: 380, height: 44, kind: 'text' },
  time: { width: 300, height: 88, kind: 'text' },
  date: { width: 220, height: 30, kind: 'text' },
  message: { width: 320, height: 36, kind: 'text' },
  quote: { width: 460, height: 76, kind: 'text' },
  quoteInfo: { width: 190, height: 58, kind: 'card' },
  quicklinks: { width: 300, height: 52, kind: 'field' },
  weather: { width: 200, height: 110, kind: 'card' },
  notes: { width: 280, height: 180, kind: 'card' },
  todo: { width: 280, height: 200, kind: 'card' },
  countdown: { width: 240, height: 110, kind: 'card' },
  news: { width: 320, height: 240, kind: 'card' },
  embed: { width: 400, height: 300, kind: 'card' },
  custom: { width: 260, height: 150, kind: 'card' },
  refresh: BUTTON,
  maximise: BUTTON,
  settingsButton: BUTTON,
};

const UNKNOWN: Size = { width: 240, height: 120, kind: 'card' };

const VARIANTS: Record<string, (settings: Record<string, unknown>) => Partial<Size>> = {
  time: ({ type }) => {
    if (type === 'analogue') {
      return { width: 180, height: 180 };
    }

    return type === 'world' ? { width: 260, height: 150, kind: 'card' } : {};
  },
  countdown: ({ style }) => (style === 'plain' ? { kind: 'text', height: 60 } : {}),
  quote: ({ authorDetails }) => (authorDetails === false ? { height: 40 } : {}),
  quicklinks: ({ show }) => (show === 'button' ? BUTTON : {}),
};

const lookUp = <T>(table: Record<string, T>, key: string) => {
  return Object.hasOwn(table, key) ? table[key] : undefined;
};

export function sizeOf({ type, width, height, settings = {} }: GroupMember): Size {
  const usual = lookUp(SIZES, type) ?? UNKNOWN;
  const variant = lookUp(VARIANTS, type)?.(settings) ?? {};
  const size = { ...usual, ...variant };
  const scale = Math.min(5, Math.max(0.1, (toNumber(own(settings, 'zoom')) ?? 100) / 100));

  return {
    kind: size.kind,
    width: width ?? size.width * scale,
    height: height ?? size.height * scale,
  };
}
