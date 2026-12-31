import { getPath, own, type Values } from '#kit/shared/values';
import { glass, px, type Brush } from './brush';
import { card, pad, row, stack, text } from './parts';

const HOUR = 10;
const MINUTE = '09';
const SECOND = '36';

type City = { name: string; hour: number; detail: string };

const CITIES: City[] = [
  { name: 'London', hour: HOUR, detail: 'Today, same time' },
  { name: 'New York', hour: 5, detail: 'Today, 5h behind' },
  { name: 'Tokyo', hour: 19, detail: 'Today, 9h ahead' },
];

function hourText(hour: number, settings: Values) {
  const twelve = own(settings, 'format') === 'twelvehour';
  const shown = String(twelve ? hour % 12 || 12 : hour);

  return own(settings, 'zeroPadded') === false ? shown : shown.padStart(2, '0');
}

const periodOf = (hour: number, settings: Values) => {
  return own(settings, 'format') === 'twelvehour' ? (hour > 11 ? 'PM' : 'AM') : '';
};

function clockText(hour: number, settings: Values) {
  const seconds = own(settings, 'seconds') === true ? `:${SECOND}` : '';

  return `${hourText(hour, settings)}:${MINUTE}${seconds}`;
}

function digital(brush: Brush, settings: Values) {
  const percentage = own(settings, 'type') === 'percentageComplete';
  const size = brush.em * 4;
  const period = percentage ? '' : periodOf(HOUR, settings);
  const style = { fontWeight: brush.weight, color: brush.colours.words, ...brush.shadow };

  return row(
    { alignItems: 'baseline' },
    text(brush, size, percentage ? '42%' : clockText(HOUR, settings), style),
    period ? text(brush, size / 2, period, style) : null,
  );
}

function vertical(brush: Brush, settings: Values) {
  const parts = [
    ['hour', hourText(HOUR, settings)],
    ['minute', MINUTE],
    ...(own(settings, 'seconds') === true ? [['second', SECOND]] : []),
  ] as [string, string][];

  return stack(
    { alignItems: 'center' },
    ...parts.map(([name, value]) => {
      const colour = getPath(settings, `verticalColours.${name}`);

      return text(brush, brush.em * 4, value, {
        lineHeight: 1,
        color: typeof colour === 'string' && colour ? colour : '#ffffff',
        fontWeight: 400,
        ...brush.shadow,
      });
    }),
  );
}

const HANDS = {
  classic: { hour: [25, 3.6], minute: [38, 2.6] },
  thin: { hour: [25, 1.8], minute: [39, 1.2] },
  bold: { hour: [24, 6], minute: [35, 4.4] },
} as const;

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

const at = (turn: number, distance: number) => {
  const angle = turn * 2 * Math.PI;

  return [50 + Math.sin(angle) * distance, 50 - Math.cos(angle) * distance] as const;
};

const hand = (
  turn: number,
  [length, width]: readonly [number, number],
  colour: string,
  tail = 0,
) => {
  const [x, y] = at(turn, length);
  const [fromX, fromY] = at(turn + 0.5, tail);

  return (
    <path
      d={`M${fromX.toFixed(2)} ${fromY.toFixed(2)}L${x.toFixed(2)} ${y.toFixed(2)}`}
      stroke={colour}
      strokeWidth={width}
      strokeLinecap="round"
    />
  );
};

function ticksOf(marks: unknown) {
  const turns = Array.from({ length: 60 }, (_, index) => index);
  const drawn = (main: boolean) => {
    return turns
      .filter((index) => (index % 5 === 0) === main)
      .map((index) => {
        const [x1, y1] = at(index / 60, main ? 43 : 45.5);
        const [x2, y2] = at(index / 60, 47);

        return `M${x1.toFixed(2)} ${y1.toFixed(2)}L${x2.toFixed(2)} ${y2.toFixed(2)}`;
      })
      .join('');
  };

  return {
    main: marks === 'hours' || marks === 'all' ? drawn(true) : '',
    small: marks === 'all' ? drawn(false) : '',
  };
}

const NUMBER_BOX = 14;

function analogue(brush: Brush, settings: Values) {
  const { ink, accent } = brush.colours;
  const marks = own(settings, 'marks');
  const numbers = own(settings, 'numbers');
  const second = own(settings, 'secondHand') === true;
  const round = own(settings, 'round') === true || getPath(settings, 'analogue.round') === true;

  const chosen = own(settings, 'hands');
  const hands = HANDS[chosen === 'thin' || chosen === 'bold' ? chosen : 'classic'];

  const face = 160;
  const part = face / 100;
  const { main, small } = ticksOf(marks);
  const labels = numbers === 'numbers' ? ROMAN.map((_, index) => String(index + 1)) : ROMAN;
  const distance = main ? 35.5 : 41;

  return (
    <div
      style={{
        ...glass(brush),
        display: 'flex',
        position: 'relative',
        flexShrink: 0,
        width: px(brush, face + 24),
        height: px(brush, face + 24),
        ...(round && { borderRadius: px(brush, face) }),
      }}
    >
      <svg
        viewBox="0 0 100 100"
        fill="none"
        width={px(brush, face)}
        height={px(brush, face)}
        style={{
          position: 'absolute',
          left: px(brush, 12),
          top: px(brush, 12),
          width: px(brush, face),
          height: px(brush, face),
        }}
      >
        {main && <path d={main} stroke={ink} strokeWidth={1.6} opacity={0.7} />}
        {small && <path d={small} stroke={ink} strokeWidth={0.7} opacity={0.35} />}
        {hand((HOUR + 0.15) / 12, hands.hour, ink)}
        {hand(9 / 60, hands.minute, ink)}
        {second && hand(36 / 60, [41, 1.1], accent, 8)}
        <circle cx={50} cy={50} r={3} fill={second ? accent : ink} />
      </svg>

      {(numbers === 'numbers' || numbers === 'roman') &&
        labels.map((label, index) => {
          const [x, y] = at((index + 1) / 12, distance);

          return (
            <div
              key={label}
              style={{
                display: 'flex',
                position: 'absolute',
                alignItems: 'center',
                justifyContent: 'center',
                left: px(brush, 12 + (x - NUMBER_BOX / 2) * part),
                top: px(brush, 12 + (y - NUMBER_BOX / 2) * part),
                width: px(brush, NUMBER_BOX * part),
                height: px(brush, NUMBER_BOX * part),
                fontSize: px(brush, (numbers === 'roman' ? 7 : 8.5) * part),
                lineHeight: 1,
                fontWeight: 600,
              }}
            >
              {label}
            </div>
          );
        })}
    </div>
  );
}

function worldRow(brush: Brush, settings: Values) {
  const style = { color: brush.colours.words, ...brush.shadow };

  return row(
    { gap: px(brush, brush.em * 1.1) },
    ...CITIES.map(({ name, hour }) => {
      return stack(
        { alignItems: 'center' },
        text(brush, brush.em * 1.5, clockText(hour, settings), {
          ...style,
          fontWeight: brush.weight,
        }),
        text(brush, brush.em * 0.65, name, { ...style, fontWeight: 500 }),
      );
    }),
  );
}

function worldList(brush: Brush, settings: Values, width?: number) {
  return card(
    brush,
    { width, title: 'World clock' },
    stack(
      { padding: pad(brush, 0, 16, 12) },
      ...CITIES.map(({ name, hour, detail }) => {
        const period = periodOf(hour, settings);

        return row(
          { alignItems: 'center', justifyContent: 'space-between', padding: pad(brush, 6, 0) },
          stack(
            {},
            text(brush, 14, name, { fontWeight: 500 }),
            text(brush, 13, detail, { color: brush.colours.muted }),
          ),
          row(
            { alignItems: 'baseline', gap: px(brush, 4) },
            text(brush, 24, clockText(hour, settings), { fontWeight: 600 }),
            period ? text(brush, 13, period, { fontWeight: 500 }) : null,
          ),
        );
      }),
    ),
  );
}

export function clock(brush: Brush, settings: Values, width?: number) {
  switch (own(settings, 'type')) {
    case 'analogue':
      return analogue(brush, settings);

    case 'verticalClock':
      return vertical(brush, settings);

    case 'world':
      return own(settings, 'worldLayout') === 'row'
        ? worldRow(brush, settings)
        : worldList(brush, settings, width);

    default:
      return digital(brush, settings);
  }
}

const SEPARATORS: Record<string, string> = { dots: '.', dash: '-', gaps: ' - ', slashes: '/' };

export function dateText(settings: Values) {
  const read = (key: string) => own(settings, key);
  const format = read('format');
  const type = read('type');

  if (type === 'custom') {
    return 'Friday 14 May';
  }

  const ordered = (day: string, month: string, joiner: string, comma = '') => {
    if (format === 'MDY') {
      return [month, `${day}${comma}`, '2027'].join(joiner);
    }

    return (format === 'YMD' ? ['2027', month, day] : [day, month, '2027']).join(joiner);
  };

  if (type === 'short') {
    const separator = SEPARATORS[String(read('shortSeparator') ?? 'dots')] ?? '.';

    return ordered('14', read('zeroPadded') === false ? '5' : '05', separator);
  }

  const day = read('ordinal') === true ? '14th' : '14';

  return `${ordered(day, 'May', ' ', ',')}${read('dayOfWeek') === true ? ', Friday' : ''}`;
}
