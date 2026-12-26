import { toList } from '#kit/recipe/template/convert';
import { RECIPE_LIMITS } from '#kit/recipe/limits';
import { gapField, GAPS, type BlockDefinition, type Gap } from '#kit/recipe/blocks/define';
import type { DrawnText } from '#kit/recipe/blocks/words/text';

export interface DrawnList<Drawn> {
  type: 'list';
  items: Drawn[];
  gap: Gap;
  across?: boolean;
}

export const list: BlockDefinition<DrawnList<unknown> | DrawnText> = {
  name: 'list',
  summary: 'Repeats a block for each thing in a list. Inside it, item is the current thing.',
  example: `{ "list": { "text": "{item.name}" }, "each": "{data.lines}", "max": 5 }`,
  main: { kind: 'block', required: true, summary: 'The block to repeat.' },
  fields: {
    each: { kind: 'template', required: true, summary: 'The list to go through.' },
    max: {
      kind: 'number',
      min: 1,
      max: RECIPE_LIMITS.listItems,
      fallback: 10,
      dynamic: true,
      summary: 'The most things to show.',
    },
    empty: { kind: 'template', summary: 'What to say when the list is empty.' },
    gap: gapField,
    across: { kind: 'flag', summary: 'Puts the things next to each other.' },
  },
  draw: ({ text, value, number, choice, flag, each, context }) => {
    const items = toList(value('each'), context)
      .slice(0, Math.min(RECIPE_LIMITS.listItems, Math.max(0, number('max', 10))))
      .map((item) => each('list', item))
      .filter((item) => item !== null);

    if (items.length) {
      return {
        type: 'list',
        items,
        gap: choice('gap', GAPS, 'normal'),
        ...(flag('across') && { across: true }),
      };
    }

    const empty = text('empty');

    return empty ? { type: 'text', text: empty, size: 'normal', tone: 'muted', bold: false } : null;
  },
};
