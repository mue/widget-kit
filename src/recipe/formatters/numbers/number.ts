import { decimalsIn, formatNumber } from './numbers';
import type { Formatter } from '#kit/recipe/formatters/define';

export const number: Formatter = {
  name: 'number',
  group: 'Numbers',
  summary:
    'Writes a number the way the reader’s language does, with the decimals you ask for. Add sign to show a plus.',
  example: { template: '{data.visits | number}', data: { visits: 12345.678 }, gives: '12,345.68' },
  args: [
    { name: 'decimals', kind: 'number' },
    { name: 'sign', kind: 'text', values: ['sign'] },
  ],

  run: (value, args, context) => formatNumber(value, context, decimalsIn(args)),
};
