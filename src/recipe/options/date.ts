import { readDate } from '#kit/recipe/dates/dates';
import type { OptionType } from './define';

export const date: OptionType = {
  name: 'date',
  summary: 'A day, written as year, month, day.',
  example: '{ "key": "start", "type": "date", "label": "First day", "default": "2027-01-01" }',
  sharing: 'content',
  fields: { default: { kind: 'day', summary: 'The day it starts with.' } },
  fallback: '',
  read: (value) => {
    return value === '' || readDate(value)?.kind === 'day' ? (value as string) : undefined;
  },
};
