import {
  BLOCKS,
  checkRecipe,
  evaluateRecipe,
  readOptions,
  recipeDefinition,
  type Recipe,
} from '../src/recipe';
import type { BlockOrBlocks } from '../src/recipe/blocks/define';
import { createSetup, findContent, readSetup } from '../src/setup';
import { createRandom } from './fixtures/random';
import { wordsIn } from './fixtures/words';

const surroundings = {
  now: Date.parse('2026-12-23T12:00:00Z'),
  language: 'en-GB',
  timeZone: 'UTC',
};

const draw = (view: BlockOrBlocks, data = {}, parts: Partial<Recipe> = {}) => {
  return evaluateRecipe({ v: 1, view, ...parts }, { ...surroundings, data }).view;
};

const words = (...args: Parameters<typeof draw>) => wordsIn(draw(...args));

describe('drawing a recipe', () => {
  test('gives plain blocks with everything filled in', () => {
    expect(
      draw({ text: 'Hello {data.name}', tone: '{data.ok | if:good:bad}' }, { name: 'Ann', ok: 1 }),
    ).toEqual({
      type: 'text',
      text: 'Hello Ann',
      size: 'normal',
      tone: 'good',
      bold: false,
    });
  });

  test('missing data leaves blocks out', () => {
    expect(
      draw([
        { value: '{data.price.gbp | currency:GBP}' },
        { image: '{data.photo}', alt: '' },
        { spark: '{data.points}', label: 'Chart' },
        { progress: '{data.percent}', label: 'Bar' },
        { link: '{data.link}', text: 'Open' },
        { stack: [{ badge: '{data.state}' }] },
      ]),
    ).toBeNull();
  });

  test('shows and hides with when and unless', () => {
    const view = [
      { text: 'some', when: '{data.list}' },
      { text: 'none', unless: '{data.list}' },
      { text: 'windy', when: '{data.wind | above:40}' },
      { text: 'calm', unless: '{data.wind | above:40}' },
    ];

    expect(words(view, { list: [1], wind: 50 })).toEqual(['some', 'windy']);
    expect(words(view, { list: [], wind: 5 })).toEqual(['none', 'calm']);
  });

  test('repeats a block, and lists inside lists use their own item', () => {
    const view = {
      list: [{ text: '{item.name}' }, { list: { text: '{item}' }, each: '{item.pets}' }],
      each: '{data.people}',
      max: 2,
    };

    const people = [{ name: 'Ann', pets: ['Rex'] }, { name: 'Bo', pets: [] }, { name: 'Cy' }];

    expect(words(view, { people })).toEqual(['Ann', 'Rex', 'Bo']);
  });

  test('says when a list is empty', () => {
    expect(words({ list: { text: '{item}' }, each: '{data.x}', empty: 'Nothing on' })).toEqual([
      'Nothing on',
    ]);
  });

  test('shows brackets and quotes', () => {
    expect(words({ text: "{{x}} {data.a | default:'it''s | a: b'}" })).toEqual(["{x} it's | a: b"]);
  });

  test('only shows pictures from named sites, and only opens https links', () => {
    const view = [
      { image: '{data.good}', alt: 'Good' },
      { image: '{data.bad}', alt: 'Bad' },
      { link: '{data.script}', text: 'Script' },
      { link: '{data.plain}', text: 'Plain' },
      { link: '{data.local}', text: 'Local' },
      { link: 'https://example.com/{data.id}', text: 'Page' },
    ];

    const data = {
      good: 'https://images.example.com/a.png',
      bad: 'https://tracker.example.org/a.png',
      script: 'javascript:alert(1)',
      plain: 'http://example.com/',
      local: 'https://192.168.0.1/',
      id: '../a?b',
    };

    expect(draw(view, data, { images: ['images.example.com'] })).toMatchObject({
      blocks: [{ type: 'image', address: data.good }],
    });
  });

  test('text from the internet stays text', () => {
    expect(words({ text: '{data.x}' }, { x: '<b>{options.secret}</b>' })).toEqual([
      '<b>{options.secret}</b>',
    ]);
  });

  test('never reads inherited values', () => {
    expect(
      words(
        [
          { text: '{data.constructor.name}' },
          { text: '{data.x.length}' },
          { text: '{data.__proto__}' },
        ],
        { x: 'abc' },
      ),
    ).toEqual([]);
  });

  test('stays small and quick with a lot of data', () => {
    const rows = Array.from({ length: 5000 }, () => ({
      day: '2027-01-01',
      rows: Array.from({ length: 50 }, () => 'x'.repeat(50)),
    }));

    const inner = {
      list: { text: '{data.rows | upcoming:day | pick:day | join}' },
      each: '{item.rows}',
      max: 50,
    };
    const started = performance.now();

    const drawn = words({ list: inner, each: '{data.rows}', max: 50 }, { rows });

    expect(drawn.length).toBeLessThanOrEqual(400);
    expect(drawn.every((text) => text.length <= 1000)).toBe(true);
    expect(performance.now() - started).toBeLessThan(3000);
  });

  describe('squares', () => {
    const chart = (parts: object, data = {}) => {
      return draw({ squares: '{data.days}', alt: 'Days', ...parts }, data);
    };

    test('are shaded by how close they are to the biggest number', () => {
      expect(chart({}, { days: [0, 1, 2, 5, 8, 6] })).toEqual({
        type: 'squares',
        shades: [0, 1, 1, 3, 4, 3],
        rows: 7,
        skip: 0,
        label: 'Days',
        tone: 'normal',
      });
    });

    test('are shaded up to max when there is one', () => {
      expect(chart({ max: 4 }, { days: [0, 1, 2, 3, 4, 9] })).toMatchObject({
        shades: [0, 1, 2, 3, 4, 4],
      });
      expect(chart({ max: '{data.goal}' }, { days: [1, 2], goal: 8 })).toMatchObject({
        shades: [1, 1],
      });
      expect(chart({ max: '{data.goal}' }, { days: [1, 2], goal: -8 })).toMatchObject({
        shades: [2, 4],
      });
    });

    test('keep a place for a day without a number', () => {
      expect(chart({}, { days: [4, null, 'x', -3, Infinity, '4'] })).toMatchObject({
        shades: [4, 0, 0, 0, 0, 4],
      });
    });

    test('show nothing without any numbers', () => {
      for (const days of [undefined, null, [], [null, {}], 'x', 5, { length: 9 }]) {
        expect(chart({}, { days })).toBeNull();
      }
    });

    test('line up the days of the week', () => {
      const skip = (parts: object) => chart(parts, { days: [1] });

      expect(skip({ start: '2026-12-21' })).toMatchObject({ skip: 0 });
      expect(skip({ start: '2026-12-27' })).toMatchObject({ skip: 6 });
      expect(skip({ start: '2026-12-27', week: 'sunday' })).toMatchObject({ skip: 0 });
      expect(skip({ start: '1969-12-30' })).toMatchObject({ skip: 1 });
      expect(skip({ start: '2026-12-23T12:00:00Z' })).toMatchObject({ skip: 2 });
      expect(skip({ start: 'soon' })).toMatchObject({ skip: 0 });
      expect(skip({ start: '2026-12-27', rows: 5 })).toMatchObject({ rows: 5, skip: 0 });
    });

    test('keep the newest of a long list, still lined up', () => {
      const days = Array.from({ length: 5000 }, (_, index) => (index === 4999 ? 1 : 0));
      const drawn = chart({ start: '2026-12-21' }, { days });

      expect(drawn).toMatchObject({ skip: (5000 - 371) % 7 });
      expect(drawn).toHaveProperty('shades.length', 371);
      expect(drawn).toHaveProperty('shades.370', 4);
    });

    test('colour in ticked days, and line them up without a start', () => {
      const ticked = { squares: '{now | days:4}', ticked: '{data.done}' };

      expect(chart(ticked, { done: ['2026-12-21', '2026-12-23', '2020-01-01'] })).toMatchObject({
        shades: [0, 4, 0, 4],
        skip: 6,
      });
      expect(chart(ticked, { done: [] })).toMatchObject({ shades: [0, 0, 0, 0] });
    });

    test('leave nothing behind in a version that doesn’t know them', () => {
      const names = BLOCKS.map(({ name }) => name).filter((name) => name !== 'squares');
      const { fields = {} } = BLOCKS.find(({ name }) => name === 'squares')!;

      expect(Object.keys(fields).filter((name) => names.includes(name))).toEqual([]);
    });

    test('count as one block', () => {
      const days = Array.from({ length: 371 }, () => 1);
      const view = [{ squares: '{data.days}', alt: 'Days' }, { text: 'After' }];

      expect(draw(view, { days })).toMatchObject({ blocks: [{ type: 'squares' }, {}] });
      expect(words(view, { days })).toEqual(['After']);
    });

    test('stay within their rows without being checked', () => {
      expect(chart({ rows: 1e9 }, { days: [1] })).toMatchObject({ rows: 10 });
      expect(chart({ rows: -5 }, { days: [1] })).toMatchObject({ rows: 1 });
    });
  });

  test('survives nonsense, checked or not', () => {
    const { next } = createRandom(7);
    const bits = [
      'text',
      'list',
      'each',
      'when',
      'stack',
      'image',
      'row',
      'spark',
      'squares',
      'ticked',
      'alt',
      'start',
      'rows',
      'max',
      'tone',
      'view',
      'v',
      'options',
      'data',
      'url',
      '__proto__',
      'constructor',
    ];
    const values = [
      '{data.a | first | get:b}',
      '{now | date:full:Mars/Base}',
      '{',
      '}}',
      "{'",
      'https://a.example.com/',
      Infinity,
      -1,
      null,
      true,
      '\udfff',
      '{item | join | steps:a:1}',
    ];

    const make = (depth: number): unknown => {
      const kind = next(depth > 5 ? 1 : 4);

      if (kind === 0) {
        return values[next(values.length)];
      }

      const entries = Array.from({ length: next(5) }, () => [
        bits[next(bits.length)],
        make(depth + 1),
      ]);

      return kind === 1 ? entries.map(([, value]) => value) : Object.fromEntries(entries);
    };

    for (let round = 0; round < 2000; round += 1) {
      const value = {
        v: 1,
        view: make(0),
        options: next(2) ? make(3) : undefined,
        data: next(3) ? undefined : make(3),
      };
      const { recipe } = checkRecipe(value);

      if (recipe) {
        evaluateRecipe(recipe, { ...surroundings, data: { a: make(2) } });
      }

      evaluateRecipe(
        { v: 1, view: value.view as BlockOrBlocks },
        { ...surroundings, data: { a: make(2) } },
      );
    }
  }, 30_000);
});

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
