import type { Align, Gap, Tone } from '#kit/recipe/blocks/define';
import type { RowAlign } from '#kit/recipe/blocks/layout/row';

export const join = (...classes: (string | false | undefined)[]) => {
  return classes.filter(Boolean).join(' ');
};

export const MUTED = 'text-[var(--widget-muted,color-mix(in_srgb,currentColor_72%,transparent))]';

export const TONE: Record<Tone, string> = {
  normal: '',
  muted: MUTED,
  good: 'text-[var(--widget-good,color-mix(in_oklab,currentColor_45%,#16a34a))]',
  warning: 'text-[var(--widget-warning,color-mix(in_oklab,currentColor_45%,#e08600))]',
  bad: 'text-[var(--widget-bad,color-mix(in_oklab,currentColor_45%,#ef4444))]',
};

export const ACCENT: Record<Tone, string> = {
  ...TONE,
  normal: 'text-[var(--widget-accent,var(--brand,currentColor))]',
};

export const TINT = 'bg-[var(--widget-tint,color-mix(in_srgb,currentColor_12%,transparent))]';
export const FAINT = 'fill-[var(--widget-tint,color-mix(in_srgb,currentColor_12%,transparent))]';
export const LINE = 'bg-[var(--widget-line,color-mix(in_srgb,currentColor_18%,transparent))]';

export const GAP: Record<Gap, string> = {
  none: 'gap-0',
  small: 'gap-1',
  normal: 'gap-2.5',
  large: 'gap-5',
};

export const GAP_SIZE: Record<Gap, number> = { none: 0, small: 4, normal: 10, large: 20 };

export const STACK: Record<Align, string> = {
  start: 'items-stretch',
  center: 'items-center text-center',
  end: 'items-end text-end',
};

export const ROW: Record<RowAlign, string> = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
  spread: 'justify-between',
};
