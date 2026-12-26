import { toNumber } from '#kit/recipe/template/convert';
import { readDate, toDay } from '#kit/recipe/dates/dates';
import type { Formatter } from '#kit/recipe/formatters/define';

const DAY = 86_400_000;
const FURTHEST = 8_000_000_000_000_000;

export const shift: Formatter = {
  name: 'shift',
  group: 'Dates and times',
  summary: 'Moves a date by a number of days. Use a minus sign to go back.',
  example: { template: '{now | shift:-7 | part:date}', gives: '2026-12-16' },
  args: [{ name: 'days', kind: 'number', required: true }],

  run: (value, [days]) => {
    const date = readDate(value);
    const amount = toNumber(days);

    if (!date || amount === undefined) {
      return undefined;
    }

    const time = date.time + amount * DAY;

    return date.kind === 'day' && Math.abs(time) < FURTHEST ? toDay(time) : time;
  },
};
