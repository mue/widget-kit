import type { CSSProperties, ReactNode } from 'react';

import type { GroupMember, SetupWidget } from '#kit/setup/types';
import { getPath, own, type Values } from '#kit/shared/values';
import { fontOf, glass, inside, px, widgetBrush, type Brush } from './brush';
import { author, countdown, news, notes, pomodoro, todo, weather } from './cards';
import { clock, dateText } from './clocks';
import type { SketchIcon } from './icons';
import { button, customWidget, placeholder, plainButton, quickLinks, search } from './links';
import { row, stack, text } from './parts';

export type CustomLook = { title: string; icon?: (size: string) => ReactNode };

export type Drawing = {
  brush: Brush;
  font: string;
  legacy: boolean;
  authors: boolean;
  closeUp: boolean;
  custom: (recipe: string) => CustomLook | undefined;
};

type Draw = (brush: Brush, settings: Values, widget: GroupMember, drawing: Drawing) => ReactNode;

const BUTTONS: Record<string, SketchIcon> = {
  refresh: 'refresh',
  maximise: 'maximise',
  settingsButton: 'settings',
};

const words = (size: number, content: string | ((settings: Values) => string)): Draw => {
  return (brush, settings, { width }) => {
    const { colours, em, weight, shadow } = brush;

    return text(brush, em * size, typeof content === 'string' ? content : content(settings), {
      color: colours.words,
      fontWeight: weight,
      ...shadow,
      ...(width && { width: brush.unit(width), justifyContent: 'center', textAlign: 'center' }),
      ...(width && { whiteSpace: 'normal' }),
    });
  };
};

const press = (brush: Brush, name: SketchIcon, { legacy }: Drawing) => {
  return legacy ? plainButton(brush, name) : button(brush, name);
};

const behindButton = (name: SketchIcon, draw: Draw): Draw => {
  return (brush, settings, widget, drawing) => {
    return own(settings, 'show') === 'button' && !drawing.closeUp
      ? press(brush, name, drawing)
      : draw(brush, settings, widget, drawing);
  };
};

const QUOTE = '"The best way out is always through."';

const quote: Draw = (brush, settings, widget, drawing) => {
  const line = words(0.96, QUOTE)(brush, settings, widget, drawing);

  if (drawing.authors || own(settings, 'authorDetails') === false) {
    return line;
  }

  return stack(
    { alignItems: 'center', gap: px(brush, 20) },
    line,
    author(brush, {}, drawing.legacy),
  );
};

const custom: Draw = (brush, settings, _widget, drawing) => {
  const look = drawing.custom(String(own(settings, 'recipe') ?? ''));
  const picture = (size: string) => brush.icon('blocks', size, brush.colours.ink);

  return customWidget(brush, look?.title ?? 'Custom widget', look?.icon ?? picture);
};

const DRAWN: Record<string, Draw> = {
  time: (brush, settings, { width }) => clock(brush, settings, width),
  greeting: words(1.6, 'Good Morning'),
  date: words(1, dateText),
  message: words(1, 'Be kind to yourself'),
  quote,
  quoteInfo: (brush, settings, _widget, { legacy }) => author(brush, settings, legacy),
  weather: (brush, settings, { width }) => weather(brush, settings, width),
  todo: behindButton('todo', (brush, settings, { width }) => todo(brush, settings, width)),
  notes: behindButton('note', (brush, settings, { width }) => notes(brush, settings, width)),
  countdown: (brush, settings, { width }) => countdown(brush, settings, width),
  pomodoro: (brush, settings, { width }) => pomodoro(brush, settings, width),
  news: (brush, settings, { width }) => news(brush, settings, width),
  search: (brush, settings, { width }) => search(brush, settings, width),
  quicklinks: behindButton('links', (brush, settings, { width }) => {
    return quickLinks(brush, settings, width);
  }),
  embed: (brush, _settings, { width, height }) => placeholder(brush, width, height),
  photoArrows: (brush, _settings, _widget, drawing) => {
    return row(
      { gap: brush.unit(8) },
      press(brush, 'back', drawing),
      press(brush, 'next', drawing),
    );
  },
  custom,
};

const BOXED = ['greeting', 'date', 'message', 'quote', 'quicklinks', 'time'];
const OWN_BOX = ['analogue', 'world'];

function boxOf(brush: Brush, type: string, settings: Values): CSSProperties | null {
  const isPlain = BOXED.includes(type) && !OWN_BOX.includes(String(own(settings, 'type')));
  const custom = getPath(settings, 'surface.custom') === true;

  if (!isPlain || !custom || getPath(settings, 'surface.background') === 'none') {
    return null;
  }

  const padding = getPath(settings, 'surface.padding');

  return {
    ...glass(brush),
    padding: brush.unit(typeof padding === 'number' ? padding : 16),
  };
}

function drawMember(drawing: Drawing, widget: GroupMember) {
  const { type, settings = {} } = widget;
  const known = Object.hasOwn(BUTTONS, type) ? BUTTONS[type] : undefined;
  const brush = widgetBrush(drawing.brush, settings, Boolean(known));
  const box = boxOf(brush, type, settings);
  const draw = Object.hasOwn(DRAWN, type) ? DRAWN[type]! : custom;

  const drawn = known
    ? press(brush, known, drawing)
    : draw(box ? inside(brush) : brush, settings, widget, drawing);

  return stack({ alignItems: 'center', ...fontOf(settings, drawing.font), ...box }, drawn);
}

function drawGroup(drawing: Drawing, { items = [], settings = {} }: SetupWidget) {
  const { brush } = drawing;
  const background = own(settings, 'background') ?? 'glass';
  const colour = own(settings, 'colour');
  const boxed = background !== 'none';

  const members = items.map((item) => {
    return drawMember(
      background === 'glass' ? { ...drawing, brush: inside(brush) } : drawing,
      item,
    );
  });

  const style: CSSProperties = {
    alignItems: 'center',
    gap: brush.unit(20),
    ...(boxed && { padding: brush.unit(20), borderRadius: brush.unit(12) }),
    ...(background === 'glass' && glass({ ...brush, size: 1 })),
    ...(background === 'colour' && { background: typeof colour === 'string' ? colour : '#1f2937' }),
  };

  return (own(settings, 'direction') === 'row' ? row : stack)(style, ...members);
}

export function drawWidget(drawing: Drawing, widget: SetupWidget) {
  return widget.type === 'group' ? drawGroup(drawing, widget) : drawMember(drawing, widget);
}
