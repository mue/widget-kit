import { readOptions, recipeDefinition, type Recipe } from '#kit/recipe';
import { createSetup, findContent, readSetup } from '#kit/setup';

describe('options', () => {
  const recipe: Recipe = {
    v: 1,
    options: [
      { key: 'name', type: 'text', label: 'Name', default: 'Ann' },
      { key: 'size', type: 'number', label: 'Size', default: 5, min: 1, max: 9 },
      {
        key: 'coin',
        type: 'choice',
        label: 'Coin',
        choices: [{ value: 'btc', label: 'Bitcoin' }, 'eth'],
      },
      { key: 'big', type: 'switch', label: 'Big' },
      { key: 'day', type: 'date', label: 'Day' },
      { key: 'place', type: 'place', label: 'Place' },
    ],
    view: { text: '{options.name}' },
  };

  test('fall back to their defaults', () => {
    const defaults = { name: 'Ann', size: 5, coin: 'btc', big: false, day: '', place: null };

    expect(readOptions(recipe)).toEqual(defaults);
    expect(
      readOptions(recipe, { name: 4, size: 'x', coin: 'doge', big: 1, day: 'soon', place: 'Rome' }),
    ).toEqual(defaults);
  });

  test('keep good values within their limits', () => {
    const place = { name: 'Rome', lat: 41.9028, lon: 12.4964, street: 'secret' };

    expect(
      readOptions(recipe, { size: 99, coin: 'eth', big: true, day: '2027-01-02', place }),
    ).toEqual({
      name: 'Ann',
      size: 9,
      coin: 'eth',
      big: true,
      day: '2027-01-02',
      place: { name: 'Rome', lat: 41.9, lon: 12.5 },
    });
  });

  test('are shared like settings: places never, words only when ticked', () => {
    const definitions = {
      look: {},
      widgets: {
        custom: ({ recipe: id }: { recipe?: unknown }) =>
          recipeDefinition(id === 'known' ? recipe : null),
      },
    };

    const options = {
      name: 'Zoe',
      coin: 'eth',
      size: 7,
      place: { name: 'Rome', lat: 41.9, lon: 12.5 },
    };
    const widget = (id: string) => ({ id: 'a', type: 'custom', settings: { recipe: id, options } });
    const everything = ['a:options', 'a:options.name', 'a:options.place', 'a:options.place.name'];
    const share = (id: string, content: string[]) =>
      createSetup({ look: {}, widgets: [widget(id)] }, definitions, { content });

    expect(
      findContent({ look: {}, widgets: [widget('known')] }, definitions).map(({ id }) => id),
    ).toEqual(['a:options.name']);

    expect(share('known', []).widgets).toEqual([
      { type: 'custom', settings: { recipe: 'known', options: { size: 7, coin: 'eth' } } },
    ]);

    expect(JSON.stringify(share('known', everything))).toMatch(/^(?!.*Rome).*Zoe/);
    expect(JSON.stringify(share('gone', everything))).toMatch(/^(?!.*Rome).*Zoe/);

    const link = {
      v: 1,
      widgets: [{ type: 'custom', settings: { recipe: 'gone', options: { coin: 'eth' } } }],
    };

    expect(readSetup(link, definitions)).toEqual({ setup: link, dropped: [] });
  });
});
