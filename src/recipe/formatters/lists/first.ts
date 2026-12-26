import type { Formatter } from '#kit/recipe/formatters/define';

export const first: Formatter = {
  name: 'first',
  group: 'Lists',
  summary: 'Takes the first thing in a list.',
  example: { template: '{data.queue | first}', data: { queue: ['Ann', 'Bo'] }, gives: 'Ann' },

  run: (value) => (Array.isArray(value) ? value[0] : undefined),
};
