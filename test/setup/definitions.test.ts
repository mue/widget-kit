import { checkDefinitions, withDefaults } from '#kit/setup';
import { definitions } from '../fixtures/definitions';

describe('definitions', () => {
  test('the ones used in these tests are complete', () => {
    expect(checkDefinitions(definitions)).toEqual([]);
  });

  test('names settings that nobody classified or described', () => {
    const problems = checkDefinitions({
      look: {},
      widgets: {
        diary: {
          defaults: { enabled: true, entry: '', pages: [], owner: null },
          sharing: { pages: 'content', owner: 'look', cover: 'look' },
        },
      },
    });

    expect(problems).toEqual([
      'diary: cover is not a setting',
      'diary: entry needs a sharing class: look, content or private',
      'diary: pages needs an example entry in lists, so its entries can be checked',
      'diary: owner has no default value to check against, so it must be private',
    ]);
  });

  test('fills in what a setup left out', () => {
    const defaults = { zoom: 100, font: { family: '', weight: '400' }, options: {} };

    expect(
      withDefaults(defaults, { font: { weight: '700' }, options: { coin: 'x' }, extra: 1 }),
    ).toEqual({
      zoom: 100,
      font: { family: '', weight: '700' },
      options: { coin: 'x' },
    });
  });
});
