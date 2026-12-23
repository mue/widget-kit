import type { Drawn } from '../../src/recipe';

export function wordsIn(drawn: Drawn | null): string[] {
  if (!drawn) {
    return [];
  }

  if ('blocks' in drawn) {
    return drawn.blocks.flatMap(wordsIn);
  }

  if ('items' in drawn) {
    return drawn.items.flatMap(wordsIn);
  }

  return 'text' in drawn ? [drawn.text] : [];
}
