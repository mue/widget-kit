import { toList, toText } from '#kit/recipe/template/convert';
import type { Formatter } from '#kit/recipe/formatters/define';

export const join: Formatter = {
  name: 'join',
  group: 'Lists',
  summary: 'Writes a list as text. Give what goes between, or leave it out for commas.',
  example: {
    template: "{data.queue | join:' and '}",
    data: { queue: ['Ann', 'Bo'] },
    gives: 'Ann and Bo',
  },
  args: [{ name: 'between', kind: 'text' }],

  run: (value, [between = ', '], context) =>
    toList(value, context).map(toText).filter(Boolean).join(toText(between)),
};
