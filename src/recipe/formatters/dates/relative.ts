import { readDate } from '#kit/recipe/dates/dates';
import { relativeText } from './date-text';
import type { Formatter } from '#kit/recipe/formatters/define';

export const relative: Formatter = {
  name: 'relative',
  group: 'Dates and times',
  summary: 'Says how far away a date is, in the past or the future.',
  example: {
    template: '{data.start | relative}',
    data: { start: '2026-12-24' },
    gives: 'tomorrow',
  },

  usesClock: true,
  run: (value, _args, context) => {
    const date = readDate(value);

    return date && relativeText(date, context);
  },
};
