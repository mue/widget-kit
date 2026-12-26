import { calculate } from './numbers';
import type { Formatter } from '#kit/recipe/formatters/define';

export const times: Formatter = {
  name: 'times',
  group: 'Numbers',
  summary: 'Multiplies by a number.',
  example: { template: '{data.goals | times:2}', data: { goals: 3 }, gives: '6' },
  args: [{ name: 'amount', kind: 'number', required: true }],

  run: (value, [amount]) => calculate(value, amount, (a, b) => a * b),
};
