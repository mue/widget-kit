import { toText } from '#kit/recipe/template/convert';
import { readDate } from '#kit/recipe/dates/dates';
import { formatDate, zoneIn } from './date-text';
import type { Formatter } from '#kit/recipe/formatters/define';

const STYLES: Record<string, Intl.DateTimeFormatOptions> = {
  short: { dateStyle: 'short' },
  medium: { dateStyle: 'medium' },
  long: { dateStyle: 'long' },
  full: { dateStyle: 'full' },
  day: { day: 'numeric', month: 'short' },
  weekday: { weekday: 'long' },
  'weekday-short': { weekday: 'short' },
  month: { month: 'long' },
  year: { year: 'numeric' },
};

export const date: Formatter = {
  name: 'date',
  group: 'Dates and times',
  summary:
    'Writes a date. Choose short, medium, long, full, day, weekday, weekday-short, month or year. You can add a time zone.',
  example: {
    template: '{data.launch | date:long}',
    data: { launch: '2027-03-01' },
    gives: '1 March 2027',
  },
  args: [
    { name: 'style', kind: 'text' },
    { name: 'time zone', kind: 'text' },
  ],

  run: (value, args, context) => {
    const date = readDate(value);
    const style = args.map(toText).find((arg) => Object.hasOwn(STYLES, arg)) ?? 'medium';

    return date && formatDate(date, STYLES[style]!, zoneIn(args, STYLES), context);
  },
};
