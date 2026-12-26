import { toNumber } from '#kit/recipe/template/convert';
import type { Formatter } from '#kit/recipe/formatters/define';

export const steps: Formatter = {
  name: 'steps',
  group: 'Choosing',
  summary:
    'Turns a number into words. Give a word, then the number where the next word starts, and so on.',
  example: {
    template: '{data.air | steps:Good:40:Fair:80:Poor}',
    data: { air: 55 },
    gives: 'Fair',
  },
  args: [{ name: 'word', kind: 'any', required: true }],
  repeats: true,
  run: (value, args) => {
    const amount = toNumber(value);

    if (amount === undefined) {
      return undefined;
    }

    const next = args.findIndex((arg, index) => {
      return index % 2 === 1 && amount < (toNumber(arg) ?? -Infinity);
    });

    return next === -1 ? args.at(-1) : args[next - 1];
  },
};
