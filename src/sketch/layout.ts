import type { Anchor, Column, GroupMember, Place, Setup, SetupWidget } from '#kit/setup/types';
import { sizeOf, type SketchKind } from './sizes';

export type Screen = { width: number; height: number };

export type SketchBox = {
  type: string;
  kind: SketchKind;
  x: number;
  y: number;
  width: number;
  height: number;
};

export type Sketch = Screen & { colour?: string; boxes: SketchBox[] };

const MARGIN = 16;
const GAP = 20;
const PADDING = 20;

type Drawn = { width: number; height: number; boxes: SketchBox[] };

const moved = (boxes: SketchBox[], x: number, y: number) => {
  return boxes.map((box) => ({ ...box, x: box.x + x, y: box.y + y }));
};

function drawGroup({ type, items = [], settings = {} }: SetupWidget): Drawn {
  const isRow = settings.direction === 'row';
  const isCard = settings.background !== 'none';
  let along = PADDING;
  let across = 0;

  const members = items.map((item) => {
    const { width, height, kind } = sizeOf(item);
    const [x, y] = isRow ? [along, PADDING] : [PADDING, along];

    along += (isRow ? width : height) + GAP;
    across = Math.max(across, isRow ? height : width);

    return { type: item.type, kind, x, y, width, height };
  });

  const length = Math.max(PADDING * 2, along - GAP + PADDING);
  const depth = across + PADDING * 2;
  const [width, height] = isRow ? [length, depth] : [depth, length];
  const card: SketchBox = { type, kind: 'card', x: 0, y: 0, width, height };

  return { width, height, boxes: isCard ? [card, ...members] : members };
}

function drawWidget(widget: SetupWidget): Drawn {
  if (widget.items) {
    return drawGroup(widget);
  }

  const size = sizeOf(widget);

  return { ...size, boxes: [{ type: widget.type, x: 0, y: 0, ...size }] };
}

export const measure = (widget: SetupWidget): { width: number; height: number } => {
  const { width, height } = drawWidget(widget);

  return { width, height };
};

const isPinned = (place: Place | undefined) => Array.isArray(place);

const start = (side: 'start' | 'middle' | 'end', offset: number, length: number, total: number) => {
  const at = {
    start: offset,
    middle: total / 2 + offset - length / 2,
    end: total - offset - length,
  }[side];

  return Math.max(0, Math.min(at, Math.max(0, total - length)));
};

export const sidesOf = (anchor: Anchor) => {
  const horizontal = anchor.endsWith('left')
    ? 'start'
    : anchor.endsWith('right')
      ? 'end'
      : 'middle';
  const vertical = anchor.startsWith('top')
    ? 'start'
    : anchor.startsWith('bottom')
      ? 'end'
      : 'middle';

  return { horizontal, vertical } as const;
};

function placePinned(widget: SetupWidget, screen: Screen) {
  const [anchor, x, y] = widget.place as [Anchor, number, number];
  const { horizontal, vertical } = sidesOf(anchor);
  const { width, height, boxes } = drawWidget(widget);

  return moved(
    boxes,
    start(horizontal, x, width, screen.width),
    start(vertical, y, height, screen.height),
  );
}

function placeColumn(widgets: SetupWidget[], column: Column, screen: Screen) {
  const drawn = widgets
    .filter(({ place = 'center' }) => place === column)
    .map((widget) => drawWidget(widget));

  const total = drawn.reduce((sum, { height }) => sum + height + GAP, -GAP);
  const side = { left: 'start', center: 'middle', right: 'end' }[column] as 'start';
  let y = Math.max(MARGIN, (screen.height - total) / 2);

  return drawn.flatMap(({ width, height, boxes }) => {
    const x = start(side, column === 'center' ? 0 : MARGIN, width, screen.width);
    const placed = moved(boxes, x, y);

    y += height + GAP;
    return placed;
  });
}

const rounded = (box: SketchBox): SketchBox => {
  return {
    ...box,
    x: Math.round(box.x),
    y: Math.round(box.y),
    width: Math.round(box.width),
    height: Math.round(box.height),
  };
};

const withoutAuthor = <T extends GroupMember>(widget: T): T => {
  return widget.type === 'quote'
    ? { ...widget, settings: { ...widget.settings, authorDetails: false } }
    : widget;
};

function withSeparateAuthors(widgets: SetupWidget[]) {
  const separate = widgets.some(({ type, items = [] }) => {
    return type === 'quoteInfo' || items.some((item) => item.type === 'quoteInfo');
  });

  return separate
    ? widgets.map((widget) => {
        const items = widget.items?.map(withoutAuthor);

        return { ...withoutAuthor(widget), ...(items && { items }) };
      })
    : widgets;
}

const SAMPLE: SetupWidget[] = [
  { type: 'search', place: ['top-left', 16, 16] },
  { type: 'settingsButton', place: ['top-right', 16, 16] },
  { type: 'greeting', place: 'center' },
  { type: 'time', place: 'center' },
  { type: 'quote', place: 'center' },
  { type: 'quicklinks', place: 'center', settings: { style: 'card' } },
  { type: 'weather', place: ['bottom-left', 16, 16] },
  { type: 'todo', place: ['bottom-right', 16, 16] },
];

export const widgetsOf = ({ look, widgets = [] }: Setup) => {
  return look && !widgets.length ? SAMPLE : widgets;
};

export const DEFAULT_SCREEN: Screen = { width: 1440, height: 900 };

export function sketchSetup(setup: Setup, screen: Screen = DEFAULT_SCREEN): Sketch {
  const { look } = setup;
  const widgets = withSeparateAuthors(widgetsOf(setup));
  const { type, colour } = look?.background ?? {};

  const boxes = [
    ...(['left', 'center', 'right'] as const).flatMap((column) => {
      return placeColumn(widgets, column, screen);
    }),
    ...widgets
      .filter(({ place }) => isPinned(place))
      .flatMap((widget) => placePinned(widget, screen)),
  ].map(rounded);

  return { ...screen, ...(type === 'colour' && colour && { colour }), boxes };
}
