import type { BlockDefinition } from '#kit/recipe/blocks/define';

const SIZES = ['normal', 'large'] as const;

export type DrawnInput = {
  type: 'input';
  save: string;
  value: string;
  adds: string[] | null;
  label: string;
  size: 'normal' | 'large';
};

export const input: BlockDefinition<DrawnInput> = {
  name: 'input',
  summary:
    'A box people type in. What they type is kept in saved. With a list, each thing is added to it.',
  example: `{ "input": "focus", "label": "What is your main focus today?" }`,
  main: { kind: 'saved', types: ['text', 'list'], required: true, summary: 'Where it is kept.' },
  fields: {
    label: { kind: 'template', required: true, summary: 'What to type. It shows while empty.' },
    size: { kind: 'choice', values: SIZES, fallback: 'normal', summary: 'How big it is.' },
  },
  draw: ({ saved, text, choice }) => {
    const found = saved('input');
    const label = text('label');

    if (!found || !label || (found.type !== 'text' && found.type !== 'list')) {
      return null;
    }

    return {
      type: 'input',
      save: found.key,
      value: found.type === 'text' ? String(found.value) : '',
      adds: found.type === 'list' ? (found.value as string[]) : null,
      label,
      size: choice('size', SIZES, 'normal'),
    };
  },
};
