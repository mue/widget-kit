import { toNumber } from '#kit/recipe/template/convert';
import { readDate, toDay, wallTime } from '#kit/recipe/dates/dates';
import type { Formatter } from '#kit/recipe/formatters/define';

const DAY = 86_400_000;
const MOST = 50;

export const days: Formatter = {
  name: 'days',
  group: 'Dates and times',
  summary: 'Gives a list of days that ends with this one, for lists such as the last week.',
  example: { template: "{now | days:3 | join:', '}", gives: '2026-12-21, 2026-12-22, 2026-12-23' },
  args: [{ name: 'how many', kind: 'number', required: true }],

  run: (value, [amount], { timeZone }) => {
    const date = readDate(value);
    const count = Math.min(MOST, Math.max(0, Math.floor(toNumber(amount) ?? 0)));

    if (!date) {
      return undefined;
    }

    const last = date.kind === 'instant' ? wallTime(date.time, timeZone) : date.time;

    return Array.from({ length: count }, (_, index) => toDay(last - (count - 1 - index) * DAY));
  },
};
