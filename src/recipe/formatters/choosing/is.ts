import { toText } from '#kit/recipe/template/convert';
import type { Formatter } from '#kit/recipe/formatters/define';

export const is: Formatter = {
  name: 'is',
  group: 'Choosing',
  summary: 'Checks for one or more exact values. Use it in when, or before if.',
  example: {
    template: '{data.sky | is:sun:cloud | if:Dry:Wet}',
    data: { sky: 'sun' },
    gives: 'Dry',
  },
  args: [{ name: 'value', kind: 'any', required: true }],
  repeats: true,
  acceptsEmpty: true,
  run: (value, args) => args.some((arg) => toText(arg) === toText(value)),
};
