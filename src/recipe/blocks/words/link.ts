import { type BlockDefinition } from '#kit/recipe/blocks/define';

const SIZES = ['small', 'normal'] as const;

export type DrawnLink = { type: 'link'; address: string; text: string; size: 'small' | 'normal' };

export const link: BlockDefinition<DrawnLink> = {
  name: 'link',
  summary: 'Words that open a page.',
  example: `{ "link": "https://www.coingecko.com", "text": "Powered by CoinGecko" }`,
  main: {
    kind: 'address',
    required: true,
    summary: 'The address to open. It must start with https.',
  },
  fields: {
    text: { kind: 'template', required: true, summary: 'The words to show.' },
    size: {
      kind: 'choice',
      values: SIZES,
      fallback: 'normal',
      summary: 'Use small to say where the data comes from.',
    },
  },
  draw: ({ text, address: read, choice }) => {
    const address = read('link');
    const words = text('text');

    return address && words
      ? { type: 'link', address, text: words, size: choice('size', SIZES, 'normal') }
      : null;
  },
};
