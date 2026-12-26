import { toText } from '#kit/recipe/template/convert';
import type { Formatter } from '#kit/recipe/formatters/define';

export const has: Formatter = {
  name: 'has',
  group: 'Choosing',
  summary: 'Checks whether something is in a list. Use it in when, or before if.',
  example: {
    template: '{data.open | has:Monday | if:Open:Closed}',
    data: { open: ['Monday', 'Friday'] },
    gives: 'Open',
  },
  args: [{ name: 'value', kind: 'any', required: true }],
  acceptsEmpty: true,
  run: (value, [wanted]) => {
    return Array.isArray(value) && value.some((entry) => toText(entry) === toText(wanted));
  },
};
