import { calculate } from './numbers';
import type { Formatter } from '#kit/recipe/formatters/define';

export const minus: Formatter = {
  name: 'minus',
  group: 'Numbers',
  summary: 'Takes a number away.',
  example: { template: '{data.goals | minus:2}', data: { goals: 3 }, gives: '1' },
  args: [{ name: 'amount', kind: 'number', required: true }],

  run: (value, [amount]) => calculate(value, amount, (a, b) => a - b),
};
