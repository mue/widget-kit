import type { Formatter } from '#kit/recipe/formatters/define';

export const count: Formatter = {
  name: 'count',
  group: 'Lists',
  summary: 'Counts a list.',
  example: {
    template: '{data.queue | count} waiting',
    data: { queue: ['Ann', 'Bo'] },
    gives: '2 waiting',
  },

  acceptsEmpty: true,
  run: (value) => (Array.isArray(value) ? value.length : 0),
};
