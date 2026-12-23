import { toText } from '../convert';
import type { Formatter } from './define';

export const upper: Formatter = {
  name: 'upper',
  group: 'Words',
  summary: 'Makes every letter a capital.',
  example: { template: '{data.code | upper}', data: { code: 'gbp' }, gives: 'GBP' },

  run: (value, _args, { language }) => toText(value).toLocaleUpperCase(language),
};
