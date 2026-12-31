import type { ReactNode } from 'react';

import type { Setup, SetupWidget } from '#kit/setup/types';
import { backdropOf } from '#kit/sketch/backdrop';
import type { Shade } from '#kit/sketch/colours';
import { sidesOf, widgetsOf, type Screen } from '#kit/sketch/layout';
import { isCloseUp, screenFor } from '#kit/sketch/screen';
import { textureOf } from '#kit/sketch/texture';
import { fontOf, pageBrush, type Unit } from './brush';
import { drawIcon, type DrawIcon } from './icons';
import { stack } from './parts';
import { drawWidget, type CustomLook, type Drawing } from './widget';

export type DrawOptions = {
  screen?: Screen;
  unit?: (pixels: number, screen: Screen) => string;
  shade?: Shade;
  flat?: boolean;
  font?: string;
  background?: string;
  icon?: DrawIcon;
  custom?: (recipe: string) => CustomLook | undefined;
};

const ALIGN = { start: 'flex-start', middle: 'center', end: 'flex-end' } as const;
const COLUMNS = { left: 'start', center: 'middle', right: 'end' } as const;
const SCREEN_TEXT = 900;

const inPixels = (pixels: number) => `${pixels}px`;

type Layer = { key: string; unit: Unit; screen: Screen; children: ReactNode };
type Side = keyof typeof ALIGN;

const layer = (
  { key, unit, screen, children }: Layer,
  horizontal: Side,
  vertical: Side,
  gap = 0,
) => (
  <div
    key={key}
    style={{
      display: 'flex',
      position: 'absolute',
      flexDirection: 'column',
      left: 0,
      top: 0,
      width: unit(screen.width),
      height: unit(screen.height),
      alignItems: ALIGN[horizontal],
      justifyContent: ALIGN[vertical],
      ...(gap && { gap: unit(gap), padding: `0 ${unit(16)}`, boxSizing: 'border-box' }),
    }}
  >
    {children}
  </div>
);

function offsetOf(side: Side, value: number, unit: Unit, names: [start: string, end: string]) {
  const [start, end] = names;

  if (side === 'middle') {
    return { [value < 0 ? end : start]: unit(Math.abs(value) * 2) };
  }

  return { [side === 'end' ? end : start]: unit(value) };
}

const authorOf = (widgets: SetupWidget[]) => {
  return widgets.some(({ type, items = [] }) => {
    return type === 'quoteInfo' || items.some((item) => item.type === 'quoteInfo');
  });
};

export function drawSetup(setup: Setup, options: DrawOptions = {}) {
  const { screen = screenFor(setup), shade, flat = true, font = 'sans-serif' } = options;
  const { look = {} } = setup;
  const { icon = drawIcon } = options;

  const unit: Unit = (pixels) => (options.unit ?? inPixels)(pixels, screen);
  const closeUp = isCloseUp(setup);
  const shortest = closeUp ? SCREEN_TEXT : Math.min(SCREEN_TEXT, screen.height);
  const brush = pageBrush({ look, unit, em: 10 + shortest * 0.02, shade, flat, icon });
  const widgets = widgetsOf(setup);

  const drawing: Drawing = {
    brush,
    font,
    legacy: look.widgetStyle === 'legacy',
    authors: authorOf(widgets),
    closeUp,
    custom: options.custom ?? (() => undefined),
  };

  const { photo, background } = backdropOf(look);
  const behind = options.background ?? (photo ? 'transparent' : background || brush.colours.page);
  const texture = textureOf(look, unit);

  const columns = (['left', 'center', 'right'] as const).map((column) => {
    const side = COLUMNS[column];
    const inColumn = widgets.filter(({ place = 'center' }) => place === column);

    if (!inColumn.length) {
      return null;
    }

    const children = stack(
      { alignItems: ALIGN[side], gap: unit(20) },
      ...inColumn.map((widget) => drawWidget(drawing, widget)),
    );

    return layer({ key: column, unit, screen, children }, side, 'middle', 16);
  });

  const pinned = widgets.map((widget, index) => {
    if (!Array.isArray(widget.place)) {
      return null;
    }

    const [anchor, x, y] = widget.place;
    const { horizontal, vertical } = sidesOf(anchor);

    const children = stack(
      {
        ...offsetOf(horizontal, x, unit, ['marginLeft', 'marginRight']),
        ...offsetOf(vertical, y, unit, ['marginTop', 'marginBottom']),
      },
      drawWidget(drawing, widget),
    );

    return layer({ key: `pinned-${index}`, unit, screen, children }, horizontal, vertical);
  });

  return (
    <div
      style={{
        display: 'flex',
        position: 'relative',
        ...(!flat && { overflow: 'hidden' }),
        width: unit(screen.width),
        height: unit(screen.height),
        background: behind,
        color: brush.colours.words,
        fontFamily: font,
        fontWeight: 400,
        ...fontOf({ font: look.widgetFont ?? {} }, font),
      }}
    >
      {texture && (
        <div
          style={{
            display: 'flex',
            position: 'absolute',
            left: 0,
            top: 0,
            width: unit(screen.width),
            height: unit(screen.height),
            ...texture,
          }}
        />
      )}

      {columns}
      {pinned}
    </div>
  );
}
