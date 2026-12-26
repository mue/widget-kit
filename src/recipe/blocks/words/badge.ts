import { TONES, toneField, type BlockDefinition, type Tone } from '#kit/recipe/blocks/define';

export type DrawnBadge = { type: 'badge'; text: string; tone: Tone };

export const badge: BlockDefinition<DrawnBadge> = {
  name: 'badge',
  summary: 'A word or two in a small rounded shape, for a state such as Open.',
  example: `{ "badge": "Good service", "tone": "good" }`,
  main: { kind: 'template', required: true, summary: 'The words to show.' },
  fields: { tone: toneField },
  draw: ({ text, choice }) => {
    const words = text('badge');

    return words ? { type: 'badge', text: words, tone: choice('tone', TONES, 'normal') } : null;
  },
};
