import { toNumber } from '#kit/recipe/template/convert';
import { decimalsIn, formatNumber } from './numbers';
import type { Formatter } from '#kit/recipe/formatters/define';

export const percent: Formatter = {
  name: 'percent',
  group: 'Numbers',
  summary: 'Adds a percent sign. 12.5 becomes 12.5%.',
  example: { template: '{data.change | percent:1:sign}', data: { change: 2.345 }, gives: '+2.3%' },
  args: [
    { name: 'decimals', kind: 'number' },
    { name: 'sign', kind: 'text', values: ['sign'] },
  ],

  run: (value, args, context) => {
    const amount = toNumber(value);

    return amount === undefined
      ? undefined
      : formatNumber(amount / 100, context, { ...decimalsIn(args), style: 'percent' });
  },
};
