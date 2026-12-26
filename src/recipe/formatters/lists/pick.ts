import { getKey, toList, toText } from '#kit/recipe/template/convert';
import type { Formatter } from '#kit/recipe/formatters/define';

export const pick: Formatter = {
  name: 'pick',
  group: 'Lists',
  summary: 'Takes the same thing from everything in a list. Use it for charts.',
  example: {
    template: '{data.days | pick:rain | join}',
    data: { days: [{ rain: 1 }, { rain: 4 }] },
    gives: '1, 4',
  },
  args: [{ name: 'name', kind: 'text', required: true }],

  run: (value, [key], context) => toList(value, context).map((entry) => getKey(entry, toText(key))),
};
