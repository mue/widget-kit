import { isTruthy } from '#kit/recipe/template/convert';
import type { Formatter } from '#kit/recipe/formatters/define';

export const choose: Formatter = {
  name: 'if',
  group: 'Choosing',
  summary: 'Picks the first value when there is something, and the second when there isn’t.',
  example: { template: '{data.open | if:Open:Closed}', data: { open: true }, gives: 'Open' },
  args: [
    { name: 'when yes', kind: 'any', required: true },
    { name: 'when no', kind: 'any' },
  ],
  acceptsEmpty: true,
  run: (value, [yes, no]) => (isTruthy(value) ? yes : no),
};
