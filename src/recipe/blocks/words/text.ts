import { TONES, toneField, type BlockDefinition, type Tone } from '#kit/recipe/blocks/define';

const SIZES = ['small', 'normal', 'large'] as const;

export type DrawnText = {
  type: 'text';
  text: string;
  size: 'small' | 'normal' | 'large';
  tone: Tone;
  bold: boolean;
  lines?: number;
};

export const text: BlockDefinition<DrawnText> = {
  name: 'text',
  summary: 'A line or a paragraph of words.',
  example: `{ "text": "Hello, {options.name}", "size": "large" }`,
  main: { kind: 'template', required: true, summary: 'The words to show.' },
  fields: {
    size: { kind: 'choice', values: SIZES, fallback: 'normal', summary: 'How big the words are.' },
    tone: toneField,
    bold: { kind: 'flag', summary: 'Makes the words heavier.' },
    lines: {
      kind: 'number',
      min: 1,
      max: 10,
      summary: 'The most lines to show before cutting off.',
    },
  },
  draw: ({ text: read, choice, number, flag }) => {
    const words = read('text');
    const lines = number('lines', 0);

    return words
      ? {
          type: 'text',
          text: words,
          size: choice('size', SIZES, 'normal'),
          tone: choice('tone', TONES, 'normal'),
          bold: flag('bold'),
          ...(lines && { lines }),
        }
      : null;
  },
};
