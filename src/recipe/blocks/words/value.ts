import { TONES, toneField, type BlockDefinition, type Tone } from '#kit/recipe/blocks/define';

const SIZES = ['normal', 'large'] as const;

export type DrawnValue = { type: 'value'; text: string; size: 'normal' | 'large'; tone: Tone };

export const value: BlockDefinition<DrawnValue> = {
  name: 'value',
  summary: 'The main number or word of the widget, shown big.',
  example: `{ "value": "{data.price.gbp | currency:GBP}" }`,
  main: { kind: 'template', required: true, summary: 'What to show.' },
  fields: {
    size: { kind: 'choice', values: SIZES, fallback: 'normal', summary: 'How big it is.' },
    tone: toneField,
  },
  draw: ({ text, choice }) => {
    const words = text('value');

    return words
      ? {
          type: 'value',
          text: words,
          size: choice('size', SIZES, 'normal'),
          tone: choice('tone', TONES, 'normal'),
        }
      : null;
  },
};
