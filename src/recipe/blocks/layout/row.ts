import { ALIGNS, gapField, GAPS, type BlockDefinition, type Gap } from '#kit/recipe/blocks/define';

const ROW_ALIGNS = [...ALIGNS, 'spread'] as const;

export type RowAlign = (typeof ROW_ALIGNS)[number];

export interface DrawnRow<Drawn> {
  type: 'row';
  blocks: Drawn[];
  gap: Gap;
  align: RowAlign;
}

export const row: BlockDefinition<DrawnRow<unknown>> = {
  name: 'row',
  summary: 'Puts blocks side by side.',
  example: `{ "row": [{ "text": "Sunset" }, { "text": "15:54" }], "align": "spread" }`,
  main: { kind: 'block', required: true, summary: 'The blocks, from left to right.' },
  fields: {
    gap: gapField,
    align: {
      kind: 'choice',
      values: ROW_ALIGNS,
      fallback: 'start',
      summary: 'Spread pushes the first and last block to the edges.',
    },
  },
  draw: ({ blocks: read, choice }) => {
    const blocks = read('row');

    return blocks.length
      ? {
          type: 'row',
          blocks,
          gap: choice('gap', GAPS, 'normal'),
          align: choice('align', ROW_ALIGNS, 'start'),
        }
      : null;
  },
};
