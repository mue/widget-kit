import { toNumber } from '#kit/recipe/template/convert';
import type { Formatter } from '#kit/recipe/formatters/define';

export const round: Formatter = {
  name: 'round',
  group: 'Numbers',
  summary: 'Rounds a number. Use it for sums and addresses. To show a number, use number.',
  example: { template: '{data.size | round:1}', data: { size: 4.256 }, gives: '4.3' },
  args: [{ name: 'decimals', kind: 'number' }],

  run: (value, [decimals = 0]) => {
    const amount = toNumber(value);
    const scale = 10 ** Math.min(10, Math.max(0, toNumber(decimals) ?? 0));

    return amount === undefined ? undefined : Math.round(amount * scale) / scale;
  },
};
