import { toText } from '#kit/recipe/template/convert';
import type { Formatter } from '#kit/recipe/formatters/define';

const SLUG = /^[a-z\d]+([-_][a-z\d]+)*$/;

export const title: Formatter = {
  name: 'title',
  group: 'Words',
  summary: 'Starts each word with a capital letter.',
  example: { template: '{data.coin | title}', data: { coin: 'usd-coin' }, gives: 'Usd Coin' },

  run: (value, _args, { language }) => {
    const text = toText(value);
    const words = SLUG.test(text) ? text.replaceAll(/[-_]/g, ' ') : text;

    return words.replaceAll(/(^|\s)\p{L}/gu, (start) => start.toLocaleUpperCase(language));
  },
};
