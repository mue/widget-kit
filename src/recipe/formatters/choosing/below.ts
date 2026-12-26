import { toNumber } from '#kit/recipe/template/convert';
import type { Formatter } from '#kit/recipe/formatters/define';

export const below: Formatter = {
  name: 'below',
  group: 'Choosing',
  summary: 'Checks if a number is less than another.',
  example: {
    template: '{data.wind | below:40 | if:Calm:Windy}',
    data: { wind: 55 },
    gives: 'Windy',
  },
  args: [{ name: 'number', kind: 'number', required: true }],

  run: (value, [limit]) => {
    const [a, b] = [toNumber(value), toNumber(limit)];

    return a !== undefined && b !== undefined && a < b;
  },
};
