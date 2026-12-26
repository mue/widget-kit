import { getKey, toText } from '#kit/recipe/template/convert';
import type { Formatter } from '#kit/recipe/formatters/define';

export const get: Formatter = {
  name: 'get',
  group: 'Lists',
  summary: 'Takes one thing by its name or number. Use it when the name comes from an option.',
  example: { template: '{data.prices | get:GBP}', data: { prices: { GBP: 12 } }, gives: '12' },
  args: [{ name: 'name', kind: 'any', required: true }],

  run: (value, [key]) => getKey(value, toText(key)),
};
