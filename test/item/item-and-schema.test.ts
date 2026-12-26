import { readdirSync, readFileSync } from 'node:fs';

import Ajv from 'ajv';

import { checkWidgetItem } from '#kit/item';
import { checkRecipe } from '#kit/recipe';
import { BLOCKS } from '#kit/recipe/blocks/index';
import { OPTION_TYPES } from '#kit/recipe/options/index';
import { recipeSchema, widgetItemSchema } from '#kit/schema';
import { definitions } from '../fixtures/definitions';

const ROOT = new URL('../../', import.meta.url);
const read = (path: string) => JSON.parse(readFileSync(new URL(path, ROOT), 'utf8')) as unknown;

const ajv = new Ajv({ strict: false });
const fitsRecipe = ajv.compile(recipeSchema());
const fitsItem = ajv.compile(widgetItemSchema());

const about = { name: 'A', description: 'B', type: 'widget', author: 'C' };
const recipe = (parts: object) => ({ v: 1, view: { text: 'Hello' }, ...parts });
const problems = (value: unknown) => checkRecipe(value).problems;

describe('marketplace widgets', () => {
  test.each([
    ['both a recipe and items', { ...about, recipe: recipe({}), items: [{ type: 'time' }] }, ''],
    ['neither', about, ''],
    ['no name', { ...about, name: undefined, items: [{ type: 'time' }] }, 'name'],
    ['an empty list', { ...about, items: [] }, 'items'],
    [
      'a picture that is not https',
      { ...about, icon_url: 'http://a.example.com/x', items: [{ type: 'time' }] },
      'icon_url',
    ],
    [
      'personal settings',
      { ...about, items: [{ type: 'greeting', settings: { name: 'Al' } }] },
      'items[0].settings.name',
    ],
    ['a widget that does not exist', { ...about, items: [{ type: 'aquarium' }] }, 'items[0]'],
    ['a broken recipe', { ...about, recipe: recipe({ v: 0 }) }, 'recipe.v'],
  ])('refuses %s', (_name, value, path) => {
    const checked = checkWidgetItem(value, definitions);

    expect(checked.item).toBeNull();
    expect(checked.problems.map((problem) => problem.path)).toContain(path);
  });
});

describe('the JSON Schema', () => {
  test('files are up to date. Run bun run build if not', () => {
    expect(read('schema/recipe.json')).toEqual(JSON.parse(JSON.stringify(recipeSchema())));
    expect(read('schema/widget.json')).toEqual(JSON.parse(JSON.stringify(widgetItemSchema())));
  });

  test.each(
    ['custom', 'ready'].flatMap((folder) =>
      readdirSync(new URL(`examples/${folder}`, ROOT)).map((file) => `examples/${folder}/${file}`),
    ),
  )('accepts %s', (path) => {
    fitsItem(read(path));
    expect(fitsItem.errors).toBeNull();
  });

  test.each(BLOCKS)('agrees with the checks about $name', ({ name, example, fields = {} }) => {
    const block = JSON.parse(example) as Record<string, unknown>;

    const variations = [
      block,
      { ...block, unknown: 1 },
      { ...block, [name]: 5 },
      { ...block, [name]: [] },
      { ...block, when: 5 },
      ...Object.keys(fields).flatMap((field) => [
        { ...block, [field]: { a: 1 } },
        { ...block, [field]: 1000 },
        { ...block, [field]: 'nonsense' },
        Object.fromEntries(Object.entries(block).filter(([key]) => key !== field)),
      ]),
    ];

    for (const view of variations) {
      const value = recipe({ view });
      const ignored =
        /not in this widget’s|only works inside|has to|add its site|public site|It must start|not a value/;
      const found = problems(value).filter(({ message }) => !ignored.test(message));

      expect([JSON.stringify(view), fitsRecipe(value)]).toEqual([
        JSON.stringify(view),
        found.length === 0,
      ]);
    }
  });

  test.each(OPTION_TYPES)('agrees with the checks about $name options', ({ example, fields }) => {
    const option = JSON.parse(example) as Record<string, unknown>;

    const variations = [
      option,
      { ...option, key: '1st' },
      { ...option, label: undefined },
      { ...option, extra: true },
      ...Object.keys(fields).flatMap((field) => [
        { ...option, [field]: { a: 1 } },
        { ...option, [field]: [] },
      ]),
    ].map((variation) => JSON.parse(JSON.stringify(variation)) as Record<string, unknown>);

    for (const variation of variations) {
      const value = recipe({ options: [variation] });
      const found = problems(value).filter(
        ({ message }) => !/Nothing uses|must be one of/.test(message),
      );

      expect([variation, fitsRecipe(value)]).toEqual([variation, found.length === 0]);
    }
  });
});
