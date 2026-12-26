import { ICON_NAMES, type IconName } from '#kit/recipe/icons';
import { TONES, toneField, type BlockDefinition, type Tone } from '#kit/recipe/blocks/define';

const SIZES = ['small', 'normal', 'large'] as const;

export type DrawnIcon = {
  type: 'icon';
  name: IconName;
  size: 'small' | 'normal' | 'large';
  tone: Tone;
};

export const icon: BlockDefinition<DrawnIcon> = {
  name: 'icon',
  summary:
    'A small drawing from a fixed list. It is only decoration, so say the same thing in words.',
  example: `{ "icon": "sunrise" }`,
  main: {
    kind: 'choice',
    values: ICON_NAMES,
    dynamic: true,
    required: true,
    summary: 'The name of the icon.',
  },
  fields: {
    size: { kind: 'choice', values: SIZES, fallback: 'normal', summary: 'How big it is.' },
    tone: toneField,
  },
  draw: ({ text, choice }) => {
    const name = ICON_NAMES.find((known) => known === text('icon'));

    return name
      ? {
          type: 'icon',
          name,
          size: choice('size', SIZES, 'normal'),
          tone: choice('tone', TONES, 'normal'),
        }
      : null;
  },
};
