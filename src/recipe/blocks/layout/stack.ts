import {
  ALIGNS,
  gapField,
  GAPS,
  type Align,
  type BlockDefinition,
  type Gap,
} from '#kit/recipe/blocks/define';

export interface DrawnStack<Drawn> {
  type: 'stack';
  blocks: Drawn[];
  gap: Gap;
  align: Align;
}

export const stack: BlockDefinition<DrawnStack<unknown>> = {
  name: 'stack',
  summary: 'Puts blocks under each other. A plain list of blocks does the same.',
  example: `{ "stack": [{ "label": "Now" }, { "value": "12:00" }], "gap": "small" }`,
  main: { kind: 'block', required: true, summary: 'The blocks, from top to bottom.' },
  fields: {
    gap: gapField,
    align: {
      kind: 'choice',
      values: ALIGNS,
      fallback: 'start',
      summary: 'Which side the blocks line up on.',
    },
  },
  draw: ({ blocks: read, choice }) => {
    const blocks = read('stack');

    return blocks.length
      ? {
          type: 'stack',
          blocks,
          gap: choice('gap', GAPS, 'normal'),
          align: choice('align', ALIGNS, 'start'),
        }
      : null;
  },
};
