import { kindOf } from '#kit/setup/kind';
import type { Setup, SetupWidget } from '#kit/setup/types';
import { measure, sidesOf, type Screen } from './layout';

const USUAL_WIDTH = 1440;
const TALLEST = 1600;
const GAP = 20;
const EDGE = 16;

const CLOSE_UP = { narrowest: 480, room: 0.72 };

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

const heightsOf = (widgets: SetupWidget[], size: number) => {
  return widgets.map((widget) => measure(widget).height * size);
};

function roomFor(widgets: SetupWidget[], side: 'start' | 'middle' | 'end', size: number) {
  const column = { start: 'left', middle: 'center', end: 'right' }[side];
  const stacked = widgets.filter(({ place = 'center' }) => place === column);
  const half = stacked.length ? (sum(heightsOf(stacked, size)) + GAP * stacked.length) / 2 : 0;

  const reach = { top: 0, bottom: 0, above: half, below: half };

  for (const widget of widgets) {
    const { place } = widget;

    if (!Array.isArray(place) || sidesOf(place[0]).horizontal !== side) {
      continue;
    }

    const [anchor, , y] = place;
    const { vertical } = sidesOf(anchor);
    const height = measure(widget).height * size;

    if (vertical === 'middle') {
      reach.above = Math.max(reach.above, height / 2 - y + GAP / 2);
      reach.below = Math.max(reach.below, height / 2 + y + GAP / 2);
    } else {
      const edge = vertical === 'start' ? 'top' : 'bottom';

      reach[edge] = Math.max(reach[edge], height + y);
    }
  }

  const { above, below } = reach;
  const top = Math.max(reach.top, EDGE);
  const bottom = Math.max(reach.bottom, EDGE);

  return above || below ? 2 * Math.max(above + top, below + bottom) : top + bottom;
}

export const isCloseUp = (setup: Setup) => kindOf(setup) === 'widgets';

export function screenFor(setup: Setup, ratio = 1.6): Screen {
  const { widgets = [], look } = setup;
  const size = (look?.widgetSize ?? 100) / 100;

  if (isCloseUp(setup)) {
    const width = Math.max(...widgets.map((widget) => measure(widget).width));
    const height = sum(heightsOf(widgets, 1)) + GAP * (widgets.length - 1);

    const needed = Math.max(
      CLOSE_UP.narrowest,
      width / CLOSE_UP.room,
      (height / CLOSE_UP.room) * ratio,
    );

    return { width: needed, height: needed / ratio };
  }

  const usual = USUAL_WIDTH / ratio;
  const needed = (['start', 'middle', 'end'] as const).map((side) => roomFor(widgets, side, size));
  const height = Math.min(TALLEST, Math.max(usual, ...needed));

  return { width: height * ratio, height };
}
