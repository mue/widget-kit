import { RECIPE_LIMITS } from '#kit/recipe/limits';
import type { OptionType } from './define';

export const list: OptionType = {
  name: 'list',
  summary: 'Several things people write themselves, one on each line. Use it with a list block.',
  example: '{ "key": "habits", "type": "list", "label": "Habits", "default": ["Read", "Walk"] }',
  sharing: 'content',
  fields: {
    default: { kind: 'texts', summary: 'What it starts with.' },
    placeholder: { kind: 'text', max: 60, summary: 'Faint words shown while it is empty.' },
  },
  fallback: [],
  read: (value) => {
    return Array.isArray(value)
      ? value
          .slice(0, RECIPE_LIMITS.optionItems)
          .filter((entry) => typeof entry === 'string')
          .map((entry) => entry.toWellFormed().trim().slice(0, RECIPE_LIMITS.optionText))
          .filter(Boolean)
      : undefined;
  },
};
