import type { Context } from '#kit/recipe/template/context';
import { toList, toNumber, toText } from '#kit/recipe/template/convert';
import { readDate, wallTime } from '#kit/recipe/dates/dates';
import { RECIPE_LIMITS } from '#kit/recipe/limits';
import { TONES, toneField, type BlockDefinition, type Tone } from '#kit/recipe/blocks/define';

const DAY = 86_400_000;
const DAYS_IN_WEEK = 7;
const MOST_ROWS = 10;
const LARGEST = 1_000_000_000;
const WEEK_STARTS = ['monday', 'sunday'] as const;
const FIRST_MONDAY = 4;
const FIRST_SUNDAY = 3;

const SHADES = 4;

export type DrawnSquares = {
  type: 'squares';
  shades: number[];
  rows: number;
  skip: number;
  label: string;
  tone: Tone;
};

const newest = (value: unknown) => {
  return Array.isArray(value) ? value.slice(-RECIPE_LIMITS.squares) : [];
};

function daysIntoWeek(value: unknown, week: (typeof WEEK_STARTS)[number], context: Context) {
  const date = readDate(value);

  if (!date) {
    return undefined;
  }

  const time = date.kind === 'instant' ? wallTime(date.time, context.timeZone) : date.time;
  const first = week === 'sunday' ? FIRST_SUNDAY : FIRST_MONDAY;
  const days = Math.floor(time / DAY) - first;

  return ((days % DAYS_IN_WEEK) + DAYS_IN_WEEK) % DAYS_IN_WEEK;
}

const shadeOf = (amount: number, most: number) => {
  return amount > 0 ? Math.min(SHADES, Math.max(1, Math.ceil((amount / most) * SHADES))) : 0;
};

export const squares: BlockDefinition<DrawnSquares> = {
  name: 'squares',
  summary:
    'A chart of small squares, one for each day. The bigger the number, the stronger the colour. It fills each column from the top, and shows the latest days when there isn’t room for all of them.',
  example: `{ "squares": "{data.year.days | pick:visits}", "start": "{data.year.days.0.date}", "alt": "Visits in the last year" }`,
  main: {
    kind: 'template',
    required: true,
    summary: `The list of numbers, oldest first. The last ${RECIPE_LIMITS.squares} are used. With ticked, a list of days.`,
  },
  fields: {
    alt: {
      kind: 'template',
      required: true,
      summary: 'What the chart shows, for people who can’t see it.',
    },
    max: {
      kind: 'number',
      min: 0,
      max: LARGEST,
      dynamic: true,
      summary:
        'The number that gets the strongest colour. Without it, the biggest one in the list.',
    },
    ticked: {
      kind: 'template',
      summary:
        'The days to colour in, such as a saved list. Use it when squares is a list of days.',
    },
    start: {
      kind: 'template',
      summary:
        'The day of the first thing in the list, so that each row is a day of the week. A list of days doesn’t need it.',
    },
    week: {
      kind: 'choice',
      values: WEEK_STARTS,
      fallback: 'monday',
      summary: 'The day in the top row.',
    },
    rows: {
      kind: 'number',
      min: 1,
      max: MOST_ROWS,
      fallback: DAYS_IN_WEEK,
      summary: 'How many squares are in a column. Only 7 can be days of the week.',
    },
    tone: { ...toneField, summary: 'The colour of the squares.' },
  },
  draw: ({ text, value, number, choice, context }) => {
    const all = value('squares');
    const list = toList(newest(all), context);
    const ticked = value('ticked');

    const days = Array.isArray(ticked) && new Set(toList(newest(ticked), context).map(toText));
    const amounts = list.map((entry) => {
      return days ? Number(days.has(toText(entry))) : toNumber(entry);
    });

    if (!Array.isArray(all) || amounts.every((amount) => amount === undefined)) {
      return null;
    }

    const filled = amounts.map((amount = 0) => amount);
    const wanted = number('max', 0);
    const most = wanted > 0 ? wanted : Math.max(...filled);

    const rows = Math.min(MOST_ROWS, Math.max(1, Math.round(number('rows', DAYS_IN_WEEK))));
    const week = choice('week', WEEK_STARTS, 'monday');
    const start = daysIntoWeek(value('start') || (days ? all[0] : undefined), week, context);
    const leftOut = all.length - list.length;

    return {
      type: 'squares',
      shades: filled.map((amount) => shadeOf(amount, most)),
      rows,
      skip: rows === DAYS_IN_WEEK && start !== undefined ? (start + leftOut) % DAYS_IN_WEEK : 0,
      label: text('alt'),
      tone: choice('tone', TONES, 'normal'),
    };
  },
};
