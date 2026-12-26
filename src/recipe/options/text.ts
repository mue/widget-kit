import { RECIPE_LIMITS } from '#kit/recipe/limits';
import type { OptionType } from './define';

export const text: OptionType = {
  name: 'text',
  summary: 'A box to type in.',
  example: '{ "key": "name", "type": "text", "label": "Project name", "default": "mue/mue" }',
  sharing: 'content',
  fields: {
    default: { kind: 'text', max: RECIPE_LIMITS.optionText, summary: 'What it starts with.' },
    placeholder: { kind: 'text', max: 60, summary: 'Faint words shown while it is empty.' },
  },
  fallback: '',
  read: (value) => {
    return typeof value === 'string'
      ? value.toWellFormed().trim().slice(0, RECIPE_LIMITS.optionText)
      : undefined;
  },
};
