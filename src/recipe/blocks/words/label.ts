import { type BlockDefinition } from '#kit/recipe/blocks/define';

export type DrawnLabel = { type: 'label'; text: string };

export const label: BlockDefinition<DrawnLabel> = {
  name: 'label',
  summary: 'A small, quiet title for what is next to it.',
  example: `{ "label": "Sunrise" }`,
  main: { kind: 'template', required: true, summary: 'The words to show.' },

  draw: ({ text }) => {
    const words = text('label');

    return words ? { type: 'label', text: words } : null;
  },
};
