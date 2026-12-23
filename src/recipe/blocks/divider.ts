import { type BlockDefinition } from './define';

export type DrawnDivider = { type: 'divider' };

export const divider: BlockDefinition<DrawnDivider> = {
  name: 'divider',
  summary: 'A thin line between two parts.',
  example: `{ "divider": true }`,
  main: { kind: 'flag', required: true, summary: 'Always true.' },

  draw: ({ flag }) => (flag('divider') ? { type: 'divider' } : null),
};
