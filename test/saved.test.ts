import {
  checkRecipe,
  evaluateRecipe,
  readSaved,
  recipeDefinition,
  saveValue,
  usesSeconds,
  type Drawn,
  type Recipe,
} from '../src/recipe';
import { wordsIn } from './fixtures/words';

const NOON = { now: Date.parse('2026-12-23T12:00:00Z'), timeZone: 'Europe/London' };
const NEXT_DAY = { ...NOON, now: NOON.now + 86_400_000 };

const recipe: Recipe = {
  v: 1,
  saved: {
    focus: { type: 'text', reset: 'day' },
    count: { type: 'number' },
    on: { type: 'switch' },
    days: { type: 'list' },
  },
  view: { text: '{saved.focus}' },
};

const problems = (value: object) => {
  return checkRecipe({ v: 1, ...value }).problems.map(({ path, message }) => `${path}: ${message}`);
};

const draw = (view: Recipe['view'], saved: unknown = {}) => {
  return evaluateRecipe({ ...recipe, view }, { ...NOON, saved }).view as Drawn & {
    next?: unknown;
    on?: boolean;
  };
};

describe('saved values', () => {
  test('start empty, whatever is stored', () => {
    const empty = { focus: '', count: 0, on: false, days: [] };

    for (const stored of [undefined, null, [], 'x', { focus: 'x' }, { count: { value: 'x' } }]) {
      expect(readSaved(recipe, stored, NOON)).toEqual(empty);
    }

    expect(readSaved(recipe, JSON.parse('{"__proto__":{"focus":{"value":"x"}}}'), NOON)).toEqual(
      empty,
    );
  });

  test('come back after they are saved', () => {
    let stored = saveValue(recipe, {}, 'focus', '  Write  ', NOON);

    stored = saveValue(recipe, stored, 'count', 3, NOON);

    expect(readSaved(recipe, stored, NOON)).toMatchObject({ focus: 'Write', count: 3 });
  });

  test('start again the next day only when they should', () => {
    const stored = saveValue(
      recipe,
      saveValue(recipe, {}, 'focus', 'Write', NOON),
      'count',
      3,
      NOON,
    );

    expect(readSaved(recipe, stored, NEXT_DAY)).toMatchObject({ focus: '', count: 3 });
  });

  test('use the day where the person is', () => {
    const late = { now: Date.parse('2026-12-23T23:30:00Z'), timeZone: 'Asia/Tokyo' };
    const stored = saveValue(recipe, {}, 'focus', 'Write', late);

    expect(stored.focus?.day).toBe('2026-12-24');
  });

  test('ignore names and values that do not belong', () => {
    expect(saveValue(recipe, { old: { value: 1 } }, 'other', 'x', NOON)).toEqual({});
    expect(saveValue(recipe, {}, 'count', 'x', NOON)).toEqual({});
    expect(saveValue(recipe, {}, 'constructor', 'x', NOON)).toEqual({});
  });

  test('have limits', () => {
    const { days, focus, count } = readSaved(
      recipe,
      {
        days: { value: Array.from({ length: 500 }, (_, index) => `${index}`) },
        focus: { value: 'x'.repeat(5000), day: '2026-12-23' },
        count: { value: 1e300 },
      },
      NOON,
    );

    expect(days).toHaveLength(100);
    expect((days as string[]).at(-1)).toBe('499');
    expect(focus).toHaveLength(200);
    expect(count).toBe(1e9);
  });
});

describe('blocks that change something', () => {
  test('a check turns a switch, or adds to a list and takes out', () => {
    expect(draw({ check: 'on', text: 'Done' })).toMatchObject({ on: false, next: true });

    const day = { check: 'days', value: 'Mon', text: 'Monday' };

    expect(draw(day)).toMatchObject({ on: false, next: ['Mon'] });
    expect(draw(day, { days: { value: ['Sun', 'Mon'] } })).toMatchObject({
      on: true,
      next: ['Sun'],
    });
  });

  test.each([
    [{ save: 'count', add: 2 }, 5],
    [{ save: 'count', to: '9' }, 9],
    [{ save: 'count' }, 0],
    [{ save: 'on' }, true],
    [{ save: 'days', remove: 'a' }, ['b']],
    [{ save: 'days', add: '{saved.count}' }, ['a', 'b', '3']],
    [{ save: 'days' }, []],
    [{ save: 'focus' }, ''],
  ])('a button with %j gives %j', (fields, next) => {
    const saved = { count: { value: 3 }, days: { value: ['a', 'b'] } };

    expect(draw({ button: 'Go', ...fields }, saved)).toMatchObject({ next });
  });

  test('nothing is drawn for a name that is not saved', () => {
    expect(draw({ input: 'other', label: 'Type' })).toBeNull();
    expect(draw({ input: 'toString', label: 'Type' })).toBeNull();
    expect(draw({ input: 'count', label: 'Type' })).toBeNull();
  });
});

describe('what people save stays with them', () => {
  const saved = { focus: { type: 'text' }, days: { type: 'list' } };
  const refused = 'An address can’t use what people saved, so that it never leaves Mue.';

  test.each([
    [
      'data',
      { data: { a: { url: 'https://example.com/{saved.focus}' } }, view: { text: '{data.a}' } },
    ],
    ['a link', { view: { link: 'https://example.com/{saved.focus}', text: 'Go' } }],
    ['a whole address', { view: { link: '{saved.focus}', text: 'Go' } }],
    [
      'an argument',
      { view: { link: 'https://example.com/{now | default:saved.focus}', text: 'Go' } },
    ],
    [
      'a list',
      { view: { list: { link: 'https://example.com/{item}', text: 'Go' }, each: '{saved.days}' } },
    ],
    [
      'a list in a list',
      {
        view: {
          list: { list: { link: 'https://example.com/{item}', text: 'Go' }, each: '{item}' },
          each: '{saved.days}',
        },
      },
    ],
  ])('%s cannot use it', (_, parts) => {
    expect(problems({ saved, ...parts }).join()).toContain(refused);
  });

  test('drawing refuses too, without the check', () => {
    const stored = { focus: { value: 'secret', day: '2026-12-23' }, days: { value: ['secret'] } };
    const link = { link: 'https://example.com/{saved.focus}', text: 'Go' };
    const inList = {
      list: { link: 'https://example.com/{item}', text: 'Go' },
      each: '{saved.days}',
    };
    const nested = { list: { list: inList.list, each: '{saved.days}' }, each: '{now | days:1}' };

    expect(draw(link, stored)).toBeNull();
    expect(JSON.stringify(draw(inList, stored))).not.toContain('secret');
    expect(JSON.stringify(draw(nested, stored))).not.toContain('secret');
    expect(draw({ image: 'https://example.com/a.png', alt: 'A' }, stored)).toBeNull();
  });

  test('pictures and saving do not go together', () => {
    const view = [
      { input: 'focus', label: 'Type' },
      { image: 'https://example.com/a.png', alt: 'A', when: '{saved.focus}' },
    ];

    expect(problems({ saved: { focus: saved.focus }, view }).join()).toContain(
      'can’t show pictures',
    );
  });

  test('sharing only knows about options', () => {
    expect(Object.keys(recipeDefinition(recipe).sharing)).toEqual(['recipe', 'options']);
  });
});

describe('checking saved', () => {
  test.each([
    [
      { view: { input: 'focus', label: 'Type' } },
      'view.input: “focus” is not in this widget’s saved. Add "saved": { "focus": { "type": "text" } }.',
    ],
    [
      { saved: { n: { type: 'number' } }, view: { input: 'n', label: 'Type' } },
      'view.input: This needs a saved text or list, but “n” is not one.',
    ],
    [{ saved: { n: { type: 'number' } }, view: { text: 'Hi' } }, 'saved.n: Nothing uses this.'],
    [{ saved: { n: 1 }, view: { text: 'Hi' } }, 'saved.n: This should be { "type": "text" }.'],
  ])('explains %j', (parts, message) => {
    expect(problems(parts)).toContain(message);
  });

  test('minutes and seconds stay out of addresses', () => {
    const data = { a: { url: 'https://example.com/{now | part:minute}' } };

    expect(problems({ data, view: { text: '{data.a}' } }).join()).toContain('changes all the time');
  });
});

test('random stays the same until it should change', () => {
  const words = Array.from({ length: 50 }, (_, index) => `w${index}`);
  const pick = (often: string, now: number, seed = 0) => {
    const view = { text: `{data.words | random:${often}}` };

    return wordsIn(evaluateRecipe({ v: 1, view }, { now, seed, data: { words } }).view)[0];
  };

  const days = Array.from({ length: 30 }, (_, day) => pick('day', NOON.now + day * 86_400_000));

  expect(pick('day', NOON.now + 3_600_000)).toBe(pick('day', NOON.now));
  expect(new Set(days).size).toBeGreaterThan(15);
  expect(pick('visit', NOON.now, 5)).toBe(pick('visit', NOON.now + 1e9, 5));
  expect(new Set([1, 2, 3, 4, 5].map((seed) => pick('visit', 0, seed))).size).toBeGreaterThan(2);
});

test('a widget with seconds is drawn every second', () => {
  expect(usesSeconds({ v: 1, view: { text: '{now | part:second}' } })).toBe(true);
  expect(usesSeconds({ v: 1, view: { text: '{now | time}' } })).toBe(false);
});
