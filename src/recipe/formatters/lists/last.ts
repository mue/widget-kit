import type { Formatter } from '#kit/recipe/formatters/define';

export const last: Formatter = {
  name: 'last',
  group: 'Lists',
  summary: 'Takes the last thing in a list.',
  example: { template: '{data.queue | last}', data: { queue: ['Ann', 'Bo'] }, gives: 'Bo' },

  run: (value) => (Array.isArray(value) ? value.at(-1) : undefined),
};
