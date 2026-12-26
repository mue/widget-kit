import { toList, toNumber } from '#kit/recipe/template/convert';
import type { Formatter } from '#kit/recipe/formatters/define';

export const skip: Formatter = {
  name: 'skip',
  group: 'Lists',
  summary: 'Leaves out the first things in a list.',
  example: {
    template: '{data.queue | skip:1 | join}',
    data: { queue: ['Ann', 'Bo', 'Cy'] },
    gives: 'Bo, Cy',
  },
  args: [{ name: 'how many', kind: 'number', required: true }],

  run: (value, [amount], context) => {
    return toList(value, context).slice(Math.max(0, toNumber(amount) ?? 0));
  },
};
