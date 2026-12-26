import { toText } from '#kit/recipe/template/convert';
import type { Formatter } from '#kit/recipe/formatters/define';

export const lower: Formatter = {
  name: 'lower',
  group: 'Words',
  summary: 'Makes every letter small.',
  example: { template: '{data.code | lower}', data: { code: 'GBP' }, gives: 'gbp' },

  run: (value, _args, { language }) => toText(value).toLocaleLowerCase(language),
};
