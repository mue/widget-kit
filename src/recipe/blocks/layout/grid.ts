import { gapField, GAPS, type BlockDefinition, type Gap } from '#kit/recipe/blocks/define';

export interface DrawnGrid<Drawn> {
  type: 'grid';
  blocks: Drawn[];
  columns: number;
  gap: Gap;
}

export const grid: BlockDefinition<DrawnGrid<unknown>> = {
  name: 'grid',
  summary: 'Puts blocks in columns of the same width.',
  example: `{ "grid": [{ "text": "One" }, { "text": "Two" }], "columns": 2 }`,
  main: { kind: 'block', required: true, summary: 'The blocks. They fill each row in turn.' },
  fields: {
    columns: { kind: 'number', min: 1, max: 4, fallback: 2, summary: 'How many columns.' },
    gap: gapField,
  },
  draw: ({ blocks: read, choice, number }) => {
    const blocks = read('grid');

    return blocks.length
      ? { type: 'grid', blocks, columns: number('columns', 2), gap: choice('gap', GAPS, 'normal') }
      : null;
  },
};
