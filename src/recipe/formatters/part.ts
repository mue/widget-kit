import { toText } from '../convert';
import { partsAt, readDate } from '../dates';
import type { Formatter } from './define';

const PARTS = ['date', 'year', 'month', 'day', 'hour'];

export const part: Formatter = {
  name: 'part',
  group: 'Dates and times',
  summary:
    'Takes one part of a date in plain digits, for addresses. Choose date, year, month, day or hour.',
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
    };

    return PARTS.includes(toText(name)) ? known[toText(name)] : undefined;
  },
};
