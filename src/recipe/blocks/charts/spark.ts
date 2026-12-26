import { toList, toNumber } from '#kit/recipe/template/convert';
import { TONES, toneField, type BlockDefinition, type Tone } from '#kit/recipe/blocks/define';

const MOST_POINTS = 60;

function thin(points: number[]) {
  const step = (points.length - 1) / (MOST_POINTS - 1);

  return points.length > MOST_POINTS
    ? Array.from({ length: MOST_POINTS }, (_, index) => points[Math.round(index * step)]!)
    : points;
}

export type DrawnSpark = { type: 'spark'; points: number[]; label: string; tone: Tone };

export const spark: BlockDefinition<DrawnSpark> = {
  name: 'spark',
  summary: 'A small line chart. It takes a list of numbers.',
  example: `{ "spark": "{data.week.days | pick:visits}", "label": "Visits this week" }`,
  main: { kind: 'template', required: true, summary: 'The list of numbers.' },
  fields: {
    label: {
      kind: 'template',
      required: true,
      summary: 'What the chart shows, for people who can’t see it.',
    },
    tone: toneField,
  },
  draw: ({ text, value, choice, context }) => {
    const points = toList(value('spark'), context)
      .map(toNumber)
      .filter((point) => point !== undefined);

    return points.length < 2
      ? null
      : {
          type: 'spark',
          points: thin(points),
          label: text('label'),
          tone: choice('tone', TONES, 'normal'),
        };
  },
};
