import { calculate } from './numbers';
import type { Formatter } from '#kit/recipe/formatters/define';

export const divide: Formatter = {
  name: 'divide',
  group: 'Numbers',
  summary: 'Divides by a number.',
  example: { template: '{data.goals | divide:2}', data: { goals: 3 }, gives: '1.5' },
  args: [{ name: 'amount', kind: 'number', required: true }],

  run: (value, [amount]) => calculate(value, amount, (a, b) => (b === 0 ? undefined : a / b)),
};
