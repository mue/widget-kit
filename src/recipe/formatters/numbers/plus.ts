import { calculate } from './numbers';
import type { Formatter } from '#kit/recipe/formatters/define';

export const plus: Formatter = {
  name: 'plus',
  group: 'Numbers',
  summary: 'Adds a number.',
  example: { template: '{data.goals | plus:2}', data: { goals: 3 }, gives: '5' },
  args: [{ name: 'amount', kind: 'number', required: true }],

  run: (value, [amount]) => calculate(value, amount, (a, b) => a + b),
};
