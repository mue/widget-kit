import { toText } from '#kit/recipe/template/convert';
import { partsAt, readDate } from '#kit/recipe/dates/dates';
import type { Formatter } from '#kit/recipe/formatters/define';

const PARTS = ['date', 'year', 'month', 'day', 'hour', 'minute', 'second', 'time'];

export const part: Formatter = {
  name: 'part',
  group: 'Dates and times',
  summary:
    'Takes one part of a date in plain digits. Choose date, year, month, day, hour, minute, second or time. Addresses can only use the first four.',
  example: { template: '{now | part:month}', gives: '12' },
  args: [{ name: 'part', kind: 'text', required: true, values: PARTS }],

  run: (value, [name], context) => {
    const date = readDate(value);

    if (!date) {
      return undefined;
    }

    const parts = partsAt(date.time, date.kind === 'instant' ? context.timeZone : 'UTC');
    const known: Record<string, string> = {
      ...parts,
      date: `${parts.year}-${parts.month}-${parts.day}`,
      time: `${parts.hour}:${parts.minute}`,
    };

    return PARTS.includes(toText(name)) ? known[toText(name)] : undefined;
  },
};
