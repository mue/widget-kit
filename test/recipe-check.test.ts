import { checkRecipe, RECIPE_LIMITS } from '../src/recipe';

const recipe = (parts: object) => ({ v: 1, view: { text: 'Hello' }, ...parts });

const problems = (value: unknown) => {
  return checkRecipe(value).problems.map(({ path, message }) => `${path}: ${message}`);
};

const url = (address: string, options: object[] = []) => {
  return recipe({
    options,
    data: { price: { url: address } },
    view: { text: '{data.price}{options.coin}' },
  });
};

const coin = { key: 'coin', type: 'text', label: 'Coin' };

const nest = (depth: number): object => (depth ? { stack: [nest(depth - 1)] } : { text: 'Hello' });

describe('checking a recipe', () => {
  test('accepts the smallest one', () => {
    expect(checkRecipe(recipe({}))).toEqual({ recipe: recipe({}), problems: [] });
  });

  test.each([
    [
      'a missing version',
      { view: { text: 'Hi' } },
      'v: Add "v": 1. It is the version of the format.',
    ],
    ['a newer version', recipe({ v: 2 }), 'v: This widget was made for a newer version of Mue.'],
    ['no view', { v: 1 }, 'view: A widget needs a view, which is what it shows.'],
    ['an empty view', recipe({ view: [] }), 'view: This list of blocks is empty.'],
    [
      'words instead of a block',
      recipe({ view: 'Hello' }),
      'view: This should be a block, such as { "text": "Hello" }.',
    ],
    [
      'a mistyped block',
      recipe({ view: [{ txt: 'Hello' }] }),
      'view[0]: There is no block called “txt”, so this shows nothing. Did you mean “text”?',
    ],
    [
      'two blocks in one',
      recipe({ view: { value: '1', badge: 'New' } }),
      'view: A block can only be one thing, but this has “value”, “badge”. Split it into 2 blocks.',
    ],
    [
      'a missing part',
      recipe({ images: ['a.example.com'], view: { image: 'https://a.example.com/x.png' } }),
      'view: A image needs “alt”. What is in the picture, for people who can’t see it.',
    ],
    [
      'a mistyped part',
      recipe({ view: { text: 'Hi', sise: 'large' } }),
      'view.sise: A text doesn’t use “sise”, so it is ignored. Did you mean “size”?',
    ],
    [
      'an unknown size',
      recipe({ view: { text: 'Hi', size: 'huge' } }),
      'view.size: “huge” is not one of the choices. Use small, normal, large.',
    ],
    [
      'an open bracket',
      recipe({ view: { text: 'Hi {options.name' } }),
      'view.text: In “Hi {options.name”, a { was opened but not closed. To show a bracket, write it twice.',
    ],
    [
      'an unknown option',
      recipe({ options: [coin], view: { text: '{options.con}{options.coin}' } }),
      'view.text: “options.con” is not in this widget’s options. Did you mean “coin”?',
    ],
    [
      'a source without its start',
      recipe({ view: { text: '{price}' } }),
      'view.text: In “{price}”, “price” is not a value. Start with options., data., item. or now. To show a bracket, write it twice.',
    ],
    [
      'an unknown formatter',
      recipe({ view: { text: '{now | dtae}' } }),
      'view.text: There is no formatter called “dtae”, so this shows nothing. Did you mean “date”?',
    ],
    [
      'a formatter without what it needs',
      recipe({ view: { text: '{now | shift}' } }),
      'view.text: shift needs more after it. Write it as shift:days.',
    ],
    [
      'the wrong period',
      recipe({ view: { text: '{now | through:yaer}' } }),
      'view.text: through doesn’t know “yaer”. Use day, week, month, year. Did you mean “year”?',
    ],
    [
      'item outside a list',
      recipe({ view: { text: '{item.name}' } }),
      'view.text: item only works inside a list. Use data. or options. here.',
    ],
    [
      'an option nothing uses',
      recipe({ options: [coin] }),
      'options: Nothing uses the option “coin”.',
    ],
    [
      'two options with one name',
      recipe({ options: [coin, coin], view: { text: '{options.coin}' } }),
      'options[0].key: Two options are called “coin”.',
    ],
    [
      'a default that is not a choice',
      recipe({
        options: [
          { key: 'coin', type: 'choice', label: 'Coin', choices: ['a', 'b'], default: 'c' },
        ],
        view: { text: '{options.coin}' },
      }),
      'options[0].default: The default must be one of the choices: a, b.',
    ],
    [
      'a picture from an unnamed site',
      recipe({
        data: { dog: { url: 'https://dog.ceo/api' } },
        view: { image: '{data.dog.url}', alt: 'A dog' },
      }),
      'view.image: This picture comes from the data, so add its site to images, such as "images": ["images.example.com"].',
    ],
    [
      'refreshing too often',
      recipe({
        data: { a: { url: 'https://a.example.com/', every: 1 } },
        view: { text: '{data.a}' },
      }),
      'data.a.every: This should be a number from 5 to 10080, without quotes.',
    ],
    ['too much nesting', recipe({ view: nest(9) }), /Blocks can only be 8 deep/],
    [
      'too many blocks',
      recipe({
        view: [{ grid: Array.from({ length: 99 }, () => ({ text: 'a' })) }, { text: 'b' }],
      }),
      /100 blocks at most/,
    ],
    ['something enormous', recipe({ view: { text: 'a'.repeat(RECIPE_LIMITS.size) } }), /too big/],
    ['a list', [], ': A widget is written between { and }.'],
  ])('explains %s', (_name, value, expected) => {
    const found = problems(value);

    expect(found[0]).toEqual(
      typeof expected === 'string' ? expected : expect.stringMatching(expected),
    );
  });

  test('unknown blocks, formatters and parts are warnings, so newer recipes still open', () => {
    const value = recipe({
      view: [{ text: 'Hi' }, { hologram: 'Hi' }, { text: '{now | sing}' }],
      mood: 1,
    });
    const checked = checkRecipe(value);

    expect(checked.problems.map(({ level }) => level)).toEqual(['warning', 'warning', 'warning']);
    expect(checked.recipe).toEqual(value);
  });
});

describe('addresses', () => {
  test.each([
    'https://api.example.com/price',
    'https://api.example.com/price/{options.coin}?in={options.coin | lower}',
    'https://api.example.com/{now | part:date}?to={now | shift:1 | part:date}',
  ])('allows %s', (address) => {
    expect(problems(url(address, [coin]))).toEqual([]);
  });

  test.each([
    'http://api.example.com/',
    '//api.example.com/',
    'ftp://api.example.com/',
    'https://{options.coin}/price',
    'https://{options.coin}.example.com/price',
    'https://api.example.com{options.coin}/price',
    'https://user:pass@api.example.com/',
    'https://api.example.com@evil.example.org/',
    'https://api.example.com\\@evil.example.org/',
    'https://api.example.com:8443/',
    'https://localhost/',
    'https://printer/',
    'https://printer.local/',
    'https://router.home.arpa/',
    'https://127.0.0.1/',
    'https://127.1/',
    'https://2130706433/',
    'https://0x7f000001/',
    'https://0x7f.0.0.1/',
    'https://[::1]/',
    'https://192.168.0.1/',
    'https://127.0.0.1.nip.io/',
    'https://10-0-0-1.example.com/',
    'https://localtest.me/',
    'https://api.example.com./',
    'https://API.example.com/',
    'https://ex ample.com/',
    'https://exämple.com/',
    'https://api.example.com/a b',
    'https://api.example.com/#{options.coin}',
    'https://api.example.com/?at={now}',
    'https://api.example.com/?at={now | part:hour}',
    'https://api.example.com/{data.price}',
  ])('refuses %s', (address) => {
    const { recipe: checked } = checkRecipe(url(address, [coin]));

    expect(checked).toBeNull();
  });
});
