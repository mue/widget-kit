import { readDate } from '#kit/recipe/dates/dates';
import { countdownText } from './date-text';
import type { Formatter } from '#kit/recipe/formatters/define';

export const countdown: Formatter = {
  name: 'countdown',
  group: 'Dates and times',
  summary: 'Says how long is left until a date. It gives nothing once the date has passed.',
  example: { template: '{data.start | countdown}', data: { start: '2026-12-31' }, gives: '8 days' },

  usesClock: true,
  run: (value, _args, context) => {
    const date = readDate(value);

    return date && countdownText(date, context);
  },
};
