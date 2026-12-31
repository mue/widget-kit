import { getPath, own, type Values } from '#kit/shared/values';
import { fade } from '#kit/sketch/contrast';
import { glass, px, tinted, type Brush } from './brush';
import type { SketchIcon } from './icons';
import { card, line, pad, row, stack, text } from './parts';

type Todo = [name: string, done: boolean];

const TODOS: Todo[] = [
  ['Book the train', false],
  ['Wrap presents', false],
  ['Water the plants', true],
];

const tick = (brush: Brush, done: boolean) => {
  const { accent, onAccent, muted } = brush.colours;

  return (
    <div
      style={{
        display: 'flex',
        flexShrink: 0,
        boxSizing: 'border-box',
        alignItems: 'center',
        justifyContent: 'center',
        width: px(brush, 18),
        height: px(brush, 18),
        borderRadius: px(brush, 6),
        borderWidth: px(brush, 1.5),
        borderStyle: 'solid',
        borderColor: done ? accent : muted,
        background: done ? accent : 'transparent',
      }}
    >
      {done && brush.icon('check', px(brush, 12), onAccent, 3.5)}
    </div>
  );
};

export function todo(brush: Brush, settings: Values, width?: number) {
  const { muted } = brush.colours;
  const shown = TODOS.filter(([, done]) => !done || own(settings, 'hideCompleted') !== true);

  return card(
    brush,
    { width, title: 'Todo', subtitle: '2 left' },
    stack(
      { padding: pad(brush, 0, 16, 10) },
      ...shown.map(([name, done]) => {
        return row(
          { alignItems: 'center', gap: px(brush, 10), height: px(brush, 32) },
          tick(brush, done),
          text(brush, 14, name, done ? { color: muted, textDecoration: 'line-through' } : {}),
        );
      }),
    ),
    row(
      {
        ...line(brush),
        alignItems: 'center',
        justifyContent: 'space-between',
        height: px(brush, 44),
        padding: pad(brush, 0, 16),
      },
      text(brush, 14, 'Add a todo', { color: muted }),
      brush.icon('plus', px(brush, 16), muted),
    ),
  );
}

export const notes = (brush: Brush, _settings: Values, width?: number) => {
  return card(
    brush,
    { width, title: 'Notes' },
    stack(
      { gap: px(brush, 6), height: px(brush, 118), padding: pad(brush, 2, 16, 14) },
      text(brush, 14, 'Ring the dentist'),
      text(brush, 14, 'Buy tape'),
    ),
  );
};

type Amount = [amount: string, unit: string];

const LEFT: Amount[] = [
  ['71', 'days'],
  ['13', 'hours'],
  ['51', 'minutes'],
];

export function countdown(brush: Brush, settings: Values, width?: number) {
  const { colours, em, shadow, weight } = brush;

  if (own(settings, 'style') === 'plain') {
    const style = { color: colours.words, ...shadow };

    return stack(
      { alignItems: 'center' },
      text(brush, em * 2.2, '71 days', { ...style, fontWeight: weight }),
      text(brush, em * 0.75, 'until the holiday', { ...style, fontWeight: 500 }),
    );
  }

  const seconds: Amount[] = own(settings, 'seconds') === true ? [['24', 'seconds']] : [];

  return card(
    brush,
    { width, title: 'Countdown', subtitle: 'Sat 24 Jul' },
    row(
      { gap: px(brush, 8), padding: pad(brush, 4, 16, 16) },
      ...[...LEFT, ...seconds].map(([amount, unit]) => {
        return stack(
          {
            flexGrow: 1,
            flexBasis: 0,
            flexShrink: 1,
            alignItems: 'center',
            padding: pad(brush, 10, 4),
            borderRadius: px(brush, 10),
            background: tinted(brush, 8),
          },
          text(brush, 24, amount, { fontWeight: 600 }),
          text(brush, 12, unit, { color: colours.muted }),
        );
      }),
    ),
  );
}

const round = (brush: Brush, percent: number) => (
  <div
    style={{
      display: 'flex',
      flexGrow: 1,
      height: px(brush, 4),
      borderRadius: px(brush, 2),
      background: tinted(brush, percent),
    }}
  />
);

export function pomodoro(brush: Brush, _settings: Values, width?: number) {
  const { muted, ink } = brush.colours;

  const small = (name: SketchIcon) => {
    return row({ padding: px(brush, 9) }, brush.icon(name, px(brush, 16), muted));
  };

  return card(
    brush,
    { width, title: 'Pomodoro', subtitle: 'Focus' },
    row(
      { alignItems: 'center', padding: pad(brush, 2, 16, 12) },
      text(brush, 44, '25:00', { flexGrow: 1, fontWeight: 600, lineHeight: 1 }),
      small('restart'),
      small('skip'),
      row(
        {
          marginLeft: px(brush, 4),
          padding: px(brush, 11),
          borderRadius: px(brush, 10),
          background: tinted(brush, 10),
        },
        brush.icon('play', px(brush, 18), ink),
      ),
    ),
    row(
      { gap: px(brush, 6), padding: pad(brush, 0, 16, 16) },
      ...[60, 20, 20, 20].map((percent) => round(brush, percent)),
    ),
  );
}

const HEADLINES = [
  ['Storm expected to clear by the weekend', '1 hr. ago'],
  ['New park opens beside the river', '2 hr. ago'],
  ['Night trains return to the coast', '3 hr. ago'],
] as const;

export function news(brush: Brush, settings: Values, width?: number) {
  return card(
    brush,
    { width, title: 'News' },
    ...HEADLINES.map(([title, time], index) => {
      return row(
        {
          ...(index > 0 && line(brush)),
          alignItems: 'center',
          gap: px(brush, 12),
          padding: pad(brush, 10, 16),
        },
        stack(
          { flexGrow: 1, flexShrink: 1, flexBasis: 0, gap: px(brush, 2) },
          text(brush, 14, title, { fontWeight: 500, whiteSpace: 'normal', lineHeight: 1.375 }),
          text(brush, 12, `Local news · ${time}`, { color: brush.colours.muted }),
        ),
        own(settings, 'images') === true ? (
          <div
            style={{
              display: 'flex',
              flexShrink: 0,
              width: px(brush, 56),
              height: px(brush, 56),
              borderRadius: px(brush, 10),
              background: 'linear-gradient(135deg, #7fa8c9, #d9a679)',
            }}
          />
        ) : null,
      );
    }),
  );
}

const SYMBOLS: Record<string, string> = { celsius: '°C', fahrenheit: '°F', kelvin: 'K' };

function temperatures(settings: Values) {
  const format = String(own(settings, 'tempFormat') ?? 'celsius');
  const symbol = SYMBOLS[format] ?? '°C';

  const amount = (celsius: number) => {
    if (format === 'fahrenheit') {
      return Math.round(celsius * 1.8 + 32);
    }

    return format === 'kelvin' ? celsius + 273 : celsius;
  };

  return {
    full: (celsius: number) => `${amount(celsius)}${symbol}`,
    short: (celsius: number) => `${amount(celsius)}${format === 'kelvin' ? '' : '°'}`,
  };
}

const DETAILS = [
  ['humidity', 'Humidity', '70%'],
  ['cloudiness', 'Cloudiness', '20%'],
  ['windSpeed', 'Wind speed', '3 m/s'],
  ['visibility', 'Visibility', '10 km'],
  ['atmosphericPressure', 'Pressure', '1,015 hPa'],
] as const;

const DAYS = [
  ['Sat', 'sun', 14, 7],
  ['Sun', 'cloudSun', 12, 6],
  ['Mon', 'rain', 10, 5],
  ['Tue', 'cloud', 11, 6],
] as const;

function details(brush: Brush, settings: Values) {
  const shown = DETAILS.filter(([key]) => getPath(settings, `details.${key}`) !== false);

  if (!shown.length) {
    return null;
  }

  return row(
    { ...line(brush), flexWrap: 'wrap', padding: pad(brush, 16, 20, 4) },
    ...shown.map(([, title, amount]) => {
      return stack(
        { width: '50%', gap: px(brush, 2), paddingBottom: px(brush, 12) },
        text(brush, 12, title, { color: brush.colours.muted }),
        text(brush, 15, amount, { fontWeight: 500 }),
      );
    }),
  );
}

function forecast(brush: Brush, short: (celsius: number) => string) {
  return row(
    { ...line(brush), justifyContent: 'space-between', padding: pad(brush, 16, 20) },
    ...DAYS.map(([day, name, high, low]) => {
      return stack(
        { alignItems: 'center', gap: px(brush, 4) },
        text(brush, 12, day, { color: brush.colours.muted }),
        row({ padding: pad(brush, 4, 0) }, brush.icon(name, px(brush, 20), brush.colours.ink)),
        text(brush, 14, short(high), { fontWeight: 500 }),
        text(brush, 14, short(low), { color: brush.colours.muted }),
      );
    }),
  );
}

export function weather(brush: Brush, settings: Values, width?: number) {
  const { ink, muted, words } = brush.colours;
  const { full, short } = temperatures(settings);
  const type = own(settings, 'type');
  const hasForecast = own(settings, 'forecast') === true;

  if (type === 'sentence') {
    return text(brush, 20, `Partly cloudy, ${full(11)}, with a high of ${full(13)}`, {
      color: words,
      fontWeight: 500,
      ...brush.shadow,
    });
  }

  if ((type === 'compact' || type === 'basic') && !hasForecast) {
    return row(
      { ...glass(brush), alignItems: 'center', gap: px(brush, 10), padding: pad(brush, 10, 16) },
      brush.icon('cloudSun', px(brush, 24), ink),
      text(brush, 20, full(11), { fontWeight: 500 }),
    );
  }

  const degrees = (name: 'up' | 'down', celsius: number) => {
    return row(
      { alignItems: 'center', gap: px(brush, 2) },
      brush.icon(name, px(brush, 14), muted),
      text(brush, 14, short(celsius), { color: muted }),
    );
  };

  return stack(
    { ...glass(brush), width: width ? brush.unit(width) : px(brush, 280), textAlign: 'left' },
    stack(
      { gap: px(brush, 12), padding: px(brush, 20) },
      stack(
        { gap: px(brush, 4) },
        text(brush, 14, 'London', { fontWeight: 500 }),
        row(
          { alignItems: 'center', justifyContent: 'space-between' },
          text(brush, 44, full(11), { fontWeight: 500, lineHeight: 1 }),
          brush.icon('cloudSun', px(brush, 48), ink, 1.5),
        ),
      ),
      stack(
        { gap: px(brush, 2) },
        text(brush, 14, 'Partly cloudy'),
        row(
          { alignItems: 'center', justifyContent: 'space-between' },
          text(brush, 14, `Feels like ${short(9)}`, { color: muted }),
          row({ gap: px(brush, 8) }, degrees('up', 13), degrees('down', 7)),
        ),
      ),
    ),
    type === 'expanded' ? details(brush, settings) : null,
    hasForecast ? forecast(brush, short) : null,
  );
}

const AUTHOR = 'Robert Frost';

export function author(brush: Brush, settings: Values, legacy: boolean) {
  if (legacy) {
    return text(brush, brush.em * 0.9 * 1.2, AUTHOR, {
      color: brush.colours.words,
      fontWeight: brush.weight,
      ...brush.shadow,
    });
  }

  return row(
    { ...glass(brush), alignItems: 'center', gap: px(brush, 4), padding: px(brush, 6) },
    own(settings, 'image') === false ? null : (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: px(brush, 44),
          height: px(brush, 44),
          borderRadius: px(brush, 8),
          background: fade(brush.colours.ink, 12),
        }}
      >
        {text(brush, 16, 'RF', { fontWeight: 600 })}
      </div>
    ),
    stack(
      { padding: pad(brush, 0, 10), gap: px(brush, 1) },
      text(brush, 15, AUTHOR, { fontWeight: 500 }),
      text(brush, 13, 'American poet', { color: brush.colours.muted }),
    ),
  );
}
