import type { ReactNode } from 'react';

import type { DrawnBadge } from '#kit/recipe/blocks/words/badge';
import type { DrawnLabel } from '#kit/recipe/blocks/words/label';
import type { DrawnText } from '#kit/recipe/blocks/words/text';
import type { DrawnValue } from '#kit/recipe/blocks/words/value';
import { join, MUTED, TINT, TONE } from './styles';

const WRAP = 'm-0 min-w-0 max-w-full [overflow-wrap:break-word]';

const TEXT_SIZE = {
  small: 'text-(length:--text-label) leading-snug',
  normal: 'text-(length:--text-body) leading-normal',
  large: 'text-[18px] leading-snug',
};

const VALUE_SIZE = {
  normal: 'text-(length:--text-title)',
  large: 'text-[44px]',
};

const UNBROKEN = 8;

const cutTo = (lines: number) => {
  return {
    display: '-webkit-box',
    WebkitBoxOrient: 'vertical',
    WebkitLineClamp: lines,
    overflow: 'hidden',
  } as const;
};

type Plain<Block> = Omit<Block, 'type'>;

export function Words({ children }: { children: ReactNode }) {
  return <bdi>{children}</bdi>;
}

export function TextBlock({ text, size, tone, bold, lines }: Plain<DrawnText>) {
  return (
    <p
      className={join(WRAP, TEXT_SIZE[size], TONE[tone], bold && 'font-semibold')}
      style={lines ? cutTo(lines) : undefined}
    >
      <Words>{text}</Words>
    </p>
  );
}

export function ValueBlock({ text, size, tone }: Plain<DrawnValue>) {
  return (
    <p
      className={join(
        WRAP,
        VALUE_SIZE[size],
        TONE[tone],
        text.length <= UNBROKEN && 'whitespace-nowrap',
        'leading-tight font-semibold tracking-tight tabular-nums',
      )}
    >
      <Words>{text}</Words>
    </p>
  );
}

export function LabelBlock({ text }: Plain<DrawnLabel>) {
  return (
    <p className={join(WRAP, MUTED, 'text-(length:--text-label) leading-snug font-medium')}>
      <Words>{text}</Words>
    </p>
  );
}

export function BadgeBlock({ text, tone }: Plain<DrawnBadge>) {
  return (
    <span
      className={join(
        TONE[tone],
        TINT,
        'box-border inline-block w-fit max-w-full rounded-full px-2.5 py-0.5 text-start text-(length:--text-caption) leading-normal font-medium [overflow-wrap:break-word] tabular-nums',
      )}
    >
      <Words>{text}</Words>
    </span>
  );
}
