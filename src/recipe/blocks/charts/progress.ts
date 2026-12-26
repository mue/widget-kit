import { toNumber } from '#kit/recipe/template/convert';
import { TONES, toneField, type BlockDefinition, type Tone } from '#kit/recipe/blocks/define';

export type DrawnProgress = { type: 'progress'; percent: number; label: string; tone: Tone };

export const progress: BlockDefinition<DrawnProgress> = {
  name: 'progress',
  summary: 'A bar that fills up. It takes a number from 0 to 100.',
  example: `{ "progress": "{now | through:year}", "label": "How much of the year has gone" }`,
  main: { kind: 'template', required: true, summary: 'How full it is, from 0 to 100.' },
  fields: {
    label: {
      kind: 'template',
      required: true,
      summary: 'What the bar shows, for people who can’t see it.',
    },
    tone: toneField,
  },
  draw: ({ text, value, choice }) => {
    const percent = toNumber(value('progress'));

    return percent === undefined
      ? null
      : {
          type: 'progress',
          percent: Math.min(100, Math.max(0, percent)),
          label: text('label'),
          tone: choice('tone', TONES, 'normal'),
        };
  },
};
