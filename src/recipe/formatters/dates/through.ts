import { toText } from '#kit/recipe/template/convert';
import { readDate } from '#kit/recipe/dates/dates';
import { periodAround, PERIODS } from './periods';
import type { Formatter } from '#kit/recipe/formatters/define';

export const through: Formatter = {
  name: 'through',
  group: 'Dates and times',
  summary: 'Says how much of a day, week, month or year has gone, from 0 to 100.',
  example: { template: '{now | through:year | round}', gives: '98' },
  args: [{ name: 'period', kind: 'text', required: true, values: PERIODS }],
  usesClock: true,
  run: (value, [period], context) => {
    const date = readDate(value);
    const range = date && periodAround(date, toText(period), context);

    return range && ((range.at - range.start) / (range.end - range.start)) * 100;
  },
};
