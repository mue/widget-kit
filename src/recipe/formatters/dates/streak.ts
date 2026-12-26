import { toList, toText } from '#kit/recipe/template/convert';
import { today, toDay } from '#kit/recipe/dates/dates';
import type { Formatter } from '#kit/recipe/formatters/define';

const DAY = 86_400_000;

export const streak: Formatter = {
  name: 'streak',
  group: 'Dates and times',
  summary: 'Counts how many days in a row are in a list, up to today. Today can still be missing.',
  example: {
    template: '{data.days | streak}',
    data: { days: ['2026-12-20', '2026-12-21', '2026-12-22'] },
    gives: '3',
  },
  usesClock: true,
  run: (value, _, context) => {
    const known = new Set(toList(value, context).map(toText));
    const last = today(context);

    let day = known.has(toDay(last)) ? last : last - DAY;
    let count = 0;

    while (known.has(toDay(day))) {
      count += 1;
      day -= DAY;
    }

    return count;
  },
};
