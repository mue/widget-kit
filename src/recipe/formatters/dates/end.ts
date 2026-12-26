import { toText } from '#kit/recipe/template/convert';
import { readDate, toDay } from '#kit/recipe/dates/dates';
import { periodAround, PERIODS } from './periods';
import type { Formatter } from '#kit/recipe/formatters/define';

export const end: Formatter = {
  name: 'end',
  group: 'Dates and times',
  summary: 'Gives the date a day, week, month or year ends, ready for countdown.',
  example: { template: '{now | end:year | countdown}', gives: '9 days' },
  args: [{ name: 'period', kind: 'text', required: true, values: PERIODS }],

  run: (value, [period], context) => {
    const date = readDate(value);
    const range = date && periodAround(date, toText(period), context);

    return range && toDay(range.end);
  },
};
