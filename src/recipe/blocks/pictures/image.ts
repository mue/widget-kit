import { type BlockDefinition } from '#kit/recipe/blocks/define';

const SIZES = ['small', 'medium', 'large'] as const;
const SHAPES = ['rounded', 'round'] as const;

export type DrawnImage = {
  type: 'image';
  address: string;
  alt: string;
  size: 'small' | 'medium' | 'large';
  shape: 'rounded' | 'round';
};

export const image: BlockDefinition<DrawnImage> = {
  name: 'image',
  summary: 'A picture from the internet. Its site must be in the images list.',
  example: `{ "image": "{data.dog.message}", "alt": "A dog" }`,
  main: {
    kind: 'address',
    required: true,
    summary: 'The address of the picture. It must start with https.',
  },
  fields: {
    alt: {
      kind: 'template',
      required: true,
      summary: 'What is in the picture, for people who can’t see it.',
    },
    size: {
      kind: 'choice',
      values: SIZES,
      fallback: 'large',
      summary: 'Large fills the width of the widget.',
    },
    shape: {
      kind: 'choice',
      values: SHAPES,
      fallback: 'rounded',
      summary: 'The shape of its corners.',
    },
  },
  draw: ({ text, image: read, choice }) => {
    const address = read('image');

    return address
      ? {
          type: 'image',
          address,
          alt: text('alt'),
          size: choice('size', SIZES, 'large'),
          shape: choice('shape', SHAPES, 'rounded'),
        }
      : null;
  },
};
