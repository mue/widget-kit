import type { Drawn } from './blocks';

const plain = (text: string) => text.trim().toLowerCase();

export function withoutHeading(view: Drawn | null, title: string): Drawn | null {
  if (view?.type !== 'stack' || view.blocks.length < 2) {
    return view;
  }

  const [first, ...blocks] = view.blocks;

  return first?.type === 'label' && plain(first.text) === plain(title) ? { ...view, blocks } : view;
}
