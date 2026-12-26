import { toText } from '#kit/recipe/template/convert';
import type { Formatter } from '#kit/recipe/formatters/define';

export const upper: Formatter = {
  name: 'upper',
  group: 'Words',
  summary: 'Makes every letter a capital.',
  example: { template: '{data.code | upper}', data: { code: 'gbp' }, gives: 'GBP' },

  run: (value, _args, { language }) => toText(value).toLocaleUpperCase(language),
};
