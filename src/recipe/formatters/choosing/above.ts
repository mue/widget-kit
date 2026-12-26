import { toNumber } from '#kit/recipe/template/convert';
import type { Formatter } from '#kit/recipe/formatters/define';

export const above: Formatter = {
  name: 'above',
  group: 'Choosing',
  summary: 'Checks if a number is more than another.',
  example: {
    template: '{data.wind | above:40 | if:Windy:Calm}',
    data: { wind: 55 },
    gives: 'Windy',
  },
  args: [{ name: 'number', kind: 'number', required: true }],

  run: (value, [limit]) => {
    const [a, b] = [toNumber(value), toNumber(limit)];

    return a !== undefined && b !== undefined && a > b;
  },
};
