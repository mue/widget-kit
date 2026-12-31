import type { CSSProperties, ReactNode } from 'react';

import { own, type Values } from '#kit/shared/values';
import { fade } from '#kit/sketch/contrast';
import { glass, px, tinted, type Brush } from './brush';
import type { SketchIcon } from './icons';
import { pad, row, stack, text } from './parts';

const LINKS = [
  ['Mail', '#1abc9c'],
  ['Books', '#2ecc71'],
  ['Recipes', '#f1c40f'],
  ['Football', '#e67e22'],
] as const;

const letter = (brush: Brush, name: string, colour: string) => (
  <div
    style={{
      display: 'flex',
      flexShrink: 0,
      alignItems: 'center',
      justifyContent: 'center',
      width: px(brush, 30),
      height: px(brush, 30),
      borderRadius: px(brush, 15),
      background: colour,
      color: '#000000',
      fontSize: px(brush, 15),
      lineHeight: 1,
      fontWeight: 600,
    }}
  >
    {name.charAt(0)}
  </div>
);

function link(brush: Brush, style: unknown, name: string, colour: string) {
  const { words, tile } = brush.colours;

  if (style === 'text_only') {
    return text(brush, 14, name, { color: words, ...brush.shadow });
  }

  if (style === 'tile' || style === 'hexagon' || style === 'metro') {
    const isHexagon = style === 'hexagon';
    const isMetro = style === 'metro';

    return stack(
      {
        ...glass(brush),
        alignItems: 'center',
        justifyContent: 'center',
        gap: px(brush, isMetro ? 10 : 6),
        width: px(brush, isMetro ? 128 : 102),
        height: px(brush, isHexagon ? 117 : 102),
        ...(isHexagon && {
          borderRadius: 0,
          boxShadow: 'none',
          clipPath: 'polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%)',
        }),
      },
      letter(brush, name, colour),
      text(brush, 14, name),
    );
  }

  if (style === 'card') {
    return stack(
      { alignItems: 'center', gap: px(brush, 6), padding: px(brush, 5) },
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: px(brush, 50),
          height: px(brush, 50),
          borderRadius: px(brush, 14),
          background: tile,
        }}
      >
        {letter(brush, name, colour)}
      </div>,
      text(brush, 14, name, { color: words, ...brush.shadow }),
    );
  }

  return letter(brush, name, colour);
}

export function button(brush: Brush, name: SketchIcon) {
  const { size, colours } = brush;
  const side = 24 + 19.2 * size;

  return (
    <div
      style={{
        ...glass({ ...brush, size: 1 }),
        display: 'flex',
        flexShrink: 0,
        alignItems: 'center',
        justifyContent: 'center',
        width: brush.unit(side),
        height: brush.unit(side),
      }}
    >
      {brush.icon(name, px(brush, 19.2), colours.ink)}
    </div>
  );
}

export function plainButton(brush: Brush, name: SketchIcon) {
  const colours = { ...brush.colours, glass: 'transparent', border: 0, blur: 0, shadow: 'none' };

  return button({ ...brush, colours: { ...colours, ink: colours.words } }, name);
}

export function quickLinks(brush: Brush, settings: Values, room?: number) {
  const style = own(settings, 'style');
  const layout = own(settings, 'layout');
  const columns = Number(own(settings, 'gridColumns')) || LINKS.length;
  const across = layout === 'compact' ? 1 : layout === 'grid' ? columns : LINKS.length;
  const gap = layout === 'compact' ? 4 : layout === 'grid' ? 16 : 12;

  const rows = Array.from({ length: Math.ceil(LINKS.length / across) }, (_, index) => {
    return LINKS.slice(index * across, (index + 1) * across);
  });

  const box: CSSProperties = {
    alignItems: 'center',
    gap: px(brush, gap),
    ...(room && { width: brush.unit(room) }),
  };

  return stack(
    box,
    ...rows.map((links) => {
      return row(
        { gap: px(brush, gap), alignItems: 'flex-start' },
        ...links.map(([name, colour]) => link(brush, style, name, colour)),
      );
    }),
  );
}

export function search(brush: Brush, settings: Values, width?: number) {
  const { muted } = brush.colours;
  const hasButton = own(settings, 'button') !== false;

  return row(
    {
      ...glass(brush),
      alignItems: 'center',
      gap: px(brush, 12),
      width: width ? brush.unit(width) : px(brush, 300),
      height: px(brush, 44),
      padding: pad(brush, 0, 14),
    },
    hasButton ? brush.icon('search', px(brush, 16), muted) : null,
    text(brush, 16, 'Search', { color: muted, flexGrow: 1 }),
    own(settings, 'voice') === true ? brush.icon('mic', px(brush, 16), muted) : null,
  );
}

export function customWidget(brush: Brush, title: string, picture: (size: string) => ReactNode) {
  return row(
    {
      ...glass(brush),
      alignItems: 'center',
      gap: px(brush, 12),
      padding: pad(brush, 14, 18, 14, 14),
    },
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: px(brush, 36),
        height: px(brush, 36),
        borderRadius: px(brush, 10),
        background: tinted(brush, 10),
      }}
    >
      {picture(px(brush, 20))}
    </div>,
    text(brush, 15, title, { fontWeight: 500 }),
  );
}

export const placeholder = (brush: Brush, width = 400, height = 260) => (
  <div
    style={{
      ...glass(brush),
      display: 'flex',
      flexShrink: 0,
      alignItems: 'center',
      justifyContent: 'center',
      width: brush.unit(width),
      height: brush.unit(height),
    }}
  >
    {brush.icon('globe', px(brush, 48), fade(brush.colours.ink, 45), 1.5)}
  </div>
);
