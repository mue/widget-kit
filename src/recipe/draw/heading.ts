import type { Drawn } from '#kit/recipe/blocks/index';

const plain = (text: string) => text.trim().toLowerCase();

function withoutFirst(blocks: Drawn[], title: string) {
  const [first, ...rest] = blocks;

  if (!first) {
    return blocks;
  }

  if (first.type === 'label' && rest.length && plain(first.text) === plain(title)) {
    return rest;
  }

  const inner = withoutHeading(first, title);

  return inner && inner !== first ? [inner, ...rest] : blocks;
}

export function withoutHeading(view: Drawn | null, title: string): Drawn | null {
  if (view?.type === 'stack') {
    const blocks = withoutFirst(view.blocks, title);

    return blocks === view.blocks ? view : { ...view, blocks };
  }

  if (view?.type === 'list' && view.items.length === 1) {
    const [only] = view.items;
    const inner = withoutHeading(only!, title);

    return inner && inner !== only ? { ...view, items: [inner] } : view;
  }

  return view;
}
