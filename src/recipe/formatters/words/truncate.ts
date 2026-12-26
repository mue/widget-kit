import { toNumber, toText } from '#kit/recipe/template/convert';
import type { Formatter } from '#kit/recipe/formatters/define';

export const truncate: Formatter = {
  name: 'truncate',
  group: 'Words',
  summary: 'Cuts long text to a number of characters.',
  example: {
    template: '{data.story | truncate:10}',
    data: { story: 'Once upon a time' },
    gives: 'Once upon…',
  },
  args: [{ name: 'length', kind: 'number', required: true }],

  run: (value, [length]) => {
    const characters = [...toText(value)];
    const limit = Math.max(1, toNumber(length) ?? characters.length);

    return characters.length > limit
      ? `${characters
          .slice(0, limit - 1)
          .join('')
          .trimEnd()}…`
      : characters.join('');
  },
};
