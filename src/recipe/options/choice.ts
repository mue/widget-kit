import type { OptionChoice } from '#kit/recipe/types';
import type { OptionType } from './define';

export const choiceValue = (choice: OptionChoice) => {
  return typeof choice === 'string' ? choice : choice.value;
};

export const choice: OptionType = {
  name: 'choice',
  summary: 'One thing from a list. Without a default, the first one is used.',
  example:
    '{ "key": "to", "type": "choice", "label": "Currency", "choices": [{ "value": "GBP", "label": "Pounds" }, "EUR"] }',
  sharing: 'look',
  fields: {
    choices: {
      kind: 'choices',
      required: true,
      summary: 'The list. Each is a word, or a value with a label people see.',
    },
    default: { kind: 'text', max: 100, summary: 'The value picked at first.' },
  },
  fallback: null,
  read: (value, { choices = [] }) => {
    const values = choices.map(choiceValue);

    return typeof value === 'string' && values.includes(value) ? value : undefined;
  },
};
