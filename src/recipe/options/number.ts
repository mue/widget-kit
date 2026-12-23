import type { OptionType } from './define';

const FURTHEST = 1_000_000_000;

export const number: OptionType = {
  name: 'number',
  summary: 'A number. You can set the smallest and largest.',
  example: '{ "key": "goal", "type": "number", "label": "Goal", "default": 10, "min": 1 }',
  sharing: 'look',
  fields: {
    default: { kind: 'number', min: -FURTHEST, max: FURTHEST, summary: 'What it starts with.' },
    min: { kind: 'number', min: -FURTHEST, max: FURTHEST, summary: 'The smallest number.' },
    max: { kind: 'number', min: -FURTHEST, max: FURTHEST, summary: 'The largest number.' },
  },
  fallback: 0,
  read: (value, { min = -FURTHEST, max = FURTHEST }) => {
    return typeof value === 'number' && Number.isFinite(value)
      ? Math.min(max, Math.max(min, value))
      : undefined;
  },
};
