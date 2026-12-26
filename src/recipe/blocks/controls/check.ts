import type { SavedValue } from '#kit/recipe/saved';
import type { BlockDefinition } from '#kit/recipe/blocks/define';

export type DrawnCheck = {
  type: 'check';
  save: string;
  next: SavedValue;
  on: boolean;
  text: string;
  hidden: boolean;
};

export const check: BlockDefinition<DrawnCheck> = {
  name: 'check',
  summary:
    'A box to tick. It is kept in a saved switch, or in a saved list that holds what is ticked.',
  example: `{ "check": "done", "text": "{saved.focus}" }`,
  main: { kind: 'saved', types: ['switch', 'list'], required: true, summary: 'Where it is kept.' },
  fields: {
    text: { kind: 'template', required: true, summary: 'The words next to it.' },
    value: { kind: 'template', summary: 'What to put in the list when it is ticked.' },
    hidden: { kind: 'flag', summary: 'Only reads the words out, without showing them.' },
  },
  draw: ({ saved, text, flag }) => {
    const found = saved('check');
    const words = text('text');
    const base = { type: 'check' as const, text: words, hidden: flag('hidden') };

    if (!found || !words) {
      return null;
    }

    if (found.type === 'switch') {
      const on = found.value === true;

      return { ...base, save: found.key, on, next: !on };
    }

    const value = text('value');

    if (found.type !== 'list' || !value) {
      return null;
    }

    const list = found.value as string[];
    const on = list.includes(value);

    return {
      ...base,
      save: found.key,
      on,
      next: on ? list.filter((entry) => entry !== value) : [...list, value],
    };
  },
};
