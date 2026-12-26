import { isEmpty } from '#kit/recipe/template/convert';
import type { Formatter } from '#kit/recipe/formatters/define';

export const fallback: Formatter = {
  name: 'default',
  group: 'Choosing',
  summary: 'Used when there is nothing to show.',
  example: { template: '{data.nickname | default:Friend}', data: {}, gives: 'Friend' },
  args: [{ name: 'value', kind: 'any', required: true }],
  acceptsEmpty: true,
  run: (value, [other]) => (isEmpty(value) ? other : value),
};
