import { expect, it } from 'vitest';

import { evaluateRecipe, withoutHeading, type Recipe } from '../src/recipe';

const draw = (view: Recipe['view']) => evaluateRecipe({ v: 1, view }, { now: 0 }).view;

it('leaves out a first label that repeats the title of the card', () => {
  const view = draw([{ label: 'Cat Fact' }, { text: 'Cats purr.' }]);

  expect(withoutHeading(view, 'Cat fact')).toMatchObject({ blocks: [{ text: 'Cats purr.' }] });
});

it('keeps any other label, and a label on its own', () => {
  const other = draw([{ label: 'Today' }, { text: 'Cats purr.' }]);
  const alone = draw([{ label: 'Cat fact' }]);

  expect(withoutHeading(other, 'Cat fact')).toBe(other);
  expect(withoutHeading(alone, 'Cat fact')).toBe(alone);
  expect(withoutHeading(null, 'Cat fact')).toBeNull();
});

it('looks inside a list that shows one thing', () => {
  const view = draw([
    { list: [{ label: 'Cat fact' }, { text: 'Cats purr.' }], each: '{now}', max: 1 },
    { text: 'Source' },
  ]);

  expect(JSON.stringify(withoutHeading(view, 'Cat fact'))).not.toContain('Cat fact');
});
