import { readDate } from '#kit/recipe/dates/dates';
import { formatDate, zoneIn } from './date-text';
import type { Formatter } from '#kit/recipe/formatters/define';

export const time: Formatter = {
  name: 'time',
  group: 'Dates and times',
  summary: 'Writes the time of day. It uses the reader’s time zone unless you add another.',
  example: {
    template: '{data.start | time:Asia/Tokyo}',
    data: { start: '2027-03-01T05:30:00Z' },
    gives: '14:30',
  },
  args: [{ name: 'time zone', kind: 'text' }],

  run: (value, args, context) => {
    const date = readDate(value);

    return date && date.kind !== 'day'
      ? formatDate(date, { timeStyle: 'short', hour12: context.hour12 }, zoneIn(args, {}), context)
      : undefined;
  },
};
