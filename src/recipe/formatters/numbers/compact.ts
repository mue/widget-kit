import { formatNumber } from './numbers';
import type { Formatter } from '#kit/recipe/formatters/define';

export const compact: Formatter = {
  name: 'compact',
  group: 'Numbers',
  summary: 'Shortens a big number.',
  example: { template: '{data.stars | compact}', data: { stars: 12345 }, gives: '12.3K' },

  run: (value, _args, context) =>
    formatNumber(value, context, { notation: 'compact', maximumFractionDigits: 1 }),
};
