import { createElement, type CSSProperties, type ReactNode } from 'react';

import { glass, px, tinted, type Brush } from './brush';

const LINE = 1.25;

export const text = (brush: Brush, size: number, content: string, style: CSSProperties = {}) => (
  <div
    style={{
      display: 'flex',
      flexShrink: 0,
      fontSize: px(brush, size),
      lineHeight: LINE,
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {content}
  </div>
);

const flex = (flexDirection: 'row' | 'column', style: CSSProperties, children: ReactNode[]) => {
  return createElement(
    'div',
    { style: { display: 'flex', flexDirection, flexShrink: 0, ...style } },
    ...children,
  );
};

export const stack = (style: CSSProperties, ...children: ReactNode[]) => {
  return flex('column', style, children);
};

export const row = (style: CSSProperties, ...children: ReactNode[]) => {
  return flex('row', style, children);
};

export const line = (brush: Brush): CSSProperties => ({
  borderTopWidth: px(brush, 1),
  borderTopStyle: 'solid',
  borderTopColor: tinted(brush, 12),
});

export const pad = (brush: Brush, ...sides: number[]) => {
  return sides.map((side) => px(brush, side)).join(' ');
};

export type Card = { width?: number; title: string; subtitle?: string };

export function card(brush: Brush, { width, title, subtitle }: Card, ...children: ReactNode[]) {
  const { muted } = brush.colours;

  return stack(
    {
      ...glass(brush),
      width: width ? brush.unit(width) : px(brush, 300),
      overflow: 'hidden',
      textAlign: 'left',
    },
    row(
      {
        alignItems: 'center',
        gap: px(brush, 12),
        height: px(brush, 50),
        padding: pad(brush, 0, 16),
      },
      text(brush, 15, title, { fontWeight: 500 }),
      subtitle ? text(brush, 13, subtitle, { color: muted }) : null,
    ),
    ...children,
  );
}
