import { getKey, toList, toText } from '#kit/recipe/template/convert';
import { isUpcoming, readDate } from '#kit/recipe/dates/dates';
import type { Formatter } from '#kit/recipe/formatters/define';

const WORK = 20;

export const upcoming: Formatter = {
  name: 'upcoming',
  group: 'Lists',
  summary: 'Keeps the things in a list that are today or later. Give the name of the date.',
  example: {
    template: '{data.events | upcoming:day | pick:name | join}',
    data: {
      events: [
        { name: 'Old', day: '2026-01-01' },
        { name: 'Next', day: '2027-01-01' },
      ],
    },
    gives: 'Next',
  },
  args: [{ name: 'name of the date', kind: 'text', required: true }],
  usesClock: true,
  run: (value, [key], context) => {
    return toList(value, context).filter((entry) => {
      const date = readDate(getKey(entry, toText(key)));

      return date && context.spend(WORK) && isUpcoming(date, context);
    });
  },
};
