import {
  checkDefinitions,
  createSetup,
  findContent,
  readSetup,
  withDefaults,
  type SetupState,
  type StateWidget,
} from '../src/setup';
import { definitions } from './fixtures/definitions';
import { typicalSetups } from './fixtures/setups';

const look = {
  theme: 'dark',
  widgetStyle: 'new',
  animations: true,
  background: { enabled: true, type: 'custom', blur: 4, brightness: 90 },
};

const widget = (type: string, settings = {}, rest: Partial<StateWidget> = {}): StateWidget => {
  return { id: type, type, place: 'center', settings, ...rest };
};

const personal: SetupState = {
  name: '  Mine  ',
  look,
  packs: ['abc123'],
  controls: { photo: ['bottom-left', 16, 16] },
  widgets: [
    widget('greeting', {
      enabled: true,
      zoom: 120,
      name: 'Dingus',
      customEvents: [{ id: 'x', name: 'Sam’s birthday', month: 3, date: 4 }],
      birthday: { enabled: true, date: '1970-01-01', showAge: true },
    }),
    widget('weather', { location: { name: 'Cardiff', lat: 51.48, lon: -3.18 }, type: 'expanded' }),
    widget('time', { timezone: 'America/Recife', type: 'digital' }),
    widget('notes', { name: 'Bank details', text: 'My secret' }),
    widget('todo', { items: [{ value: 'See the doctor', done: false }] }),
    widget('quicklinks', {
      bookmarkSync: { enabled: true, folderId: '42' },
      links: [{ name: 'Bank', url: 'https://bank.example.com', accessCount: 91, lastAccessed: 5 }],
    }),
    widget('embed', { url: 'https://example.com/me', refusedUrl: 'https://refused.example.com' }),
    widget(
      'group',
      { description: 'Family' },
      {
        id: 'group-1',
        items: [widget('countdown', { name: 'Party', date: '2027-01-02' }, { id: 'c1' })],
      },
    ),
  ],
};

const PRIVATE = [
  'Dingus',
  'Sam',
  '1970',
  'Cardiff',
  '51.48',
  'Recife',
  'My secret',
  'doctor',
  '42',
  'refused',
  '91',
];

describe('creating a setup', () => {
  test('writes only what differs from the defaults', () => {
    const setup = createSetup(
      {
        look: { ...look, theme: 'auto', background: { blur: 0, brightness: 60 } },
        controls: { photo: ['bottom-right', 16, 16] },
        widgets: [widget('time', { enabled: true, zoom: 100, type: 'analogue', seconds: false })],
      },
      definitions,
    );

    expect(setup).toEqual({
      v: 1,
      look: { background: { brightness: 60 } },
      controls: { photo: ['bottom-right', 16, 16] },
      widgets: [{ type: 'time', place: 'center', settings: { type: 'analogue' } }],
    });
  });

  test('leaves content out unless it is ticked', () => {
    const setup = createSetup(personal, definitions);
    const text = JSON.stringify(setup);

    expect(text).not.toMatch(/Bank|Family|Party|example\.com/);
    expect(setup.widgets).toHaveLength(8);
    expect(setup.name).toBe('Mine');
    expect(setup.controls).toBeUndefined();
    expect(setup.look?.background).toEqual({ blur: 4 });
  });

  test('lists the content that can be ticked', () => {
    expect(findContent(personal, definitions).map(({ id }) => id)).toEqual([
      'notes:name',
      'quicklinks:links',
      'embed:url',
      'group-1:description',
      'c1:name',
      'c1:date',
    ]);
  });

  test('includes ticked content, without how often a link was used', () => {
    const setup = createSetup(personal, definitions, { content: ['quicklinks:links', 'c1:name'] });

    expect(setup.widgets?.[5]?.settings).toEqual({
      links: [{ name: 'Bank', url: 'https://bank.example.com' }],
    });
    expect(setup.widgets?.[7]?.items).toEqual([{ type: 'countdown', settings: { name: 'Party' } }]);
  });

  test('never writes private settings, even when they are asked for', () => {
    const everything = personal.widgets.flatMap((item) => {
      return Object.keys(item.settings).flatMap((path) => [
        `${item.id}:${path}`,
        ...['name', 'date', 'enabled', 'folderId', 'lat'].map((key) => `${item.id}:${path}.${key}`),
      ]);
    });

    const text = JSON.stringify(createSetup(personal, definitions, { content: everything }));

    expect(text).toContain('Bank details');
    PRIVATE.forEach((secret) => expect(text).not.toContain(secret));
  });

  test('treats a setting without a class as private', () => {
    const unclassified = {
      look: {},
      widgets: { diary: { defaults: { entry: '' }, sharing: {} } },
    };

    const state = { look: {}, widgets: [widget('diary', { entry: 'Dear diary' })] };

    expect(createSetup(state, unclassified, { content: ['diary:entry'] })).toEqual({
      v: 1,
      widgets: [{ type: 'diary', place: 'center' }],
    });
  });

  test('can share one widget, even from inside a group', () => {
    const only = { look: false, packs: false, places: false, content: ['c1:date'] };

    expect(createSetup(personal, definitions, { ...only, widgets: ['c1'] })).toEqual({
      v: 1,
      name: 'Mine',
      widgets: [{ type: 'countdown', settings: { date: '2027-01-02' } }],
    });
  });
});

describe('reading a setup', () => {
  test.each(Object.entries(typicalSetups).filter(([name]) => name !== 'marketplace'))(
    'keeps everything in %s',
    (_name, setup) => {
      expect(readSetup(setup, definitions)).toEqual({ setup, dropped: [] });
    },
  );

  test('drops what it does not know and says so', () => {
    const { setup, dropped } = readSetup(
      {
        v: 7,
        mood: 'happy',
        look: { theme: 'neon', sparkle: true, background: { blur: 3, colour: 'url(//x.example)' } },
        packs: ['fine', 3],
        controls: { photo: ['top', 1, 2], other: 'left' },
        widgets: [
          { type: 'aquarium' },
          { type: 'time', place: ['nowhere', 1, 2], width: -4, tilt: 3 },
          {
            type: 'time',
            settings: {
              type: 'sundial',
              wings: 2,
              zoom: 'big',
              timezone: 'Asia/Tokyo',
              seconds: true,
            },
          },
          { type: 'custom', settings: { recipe: { v: 1 } } },
          { type: 'group', items: [{ type: 'group' }, { type: 'date' }] },
          'time',
        ],
      },
      definitions,
    );

    expect(setup).toEqual({
      v: 1,
      look: { background: { blur: 3 } },
      packs: ['fine'],
      controls: { photo: ['top', 1, 2] },
      widgets: [
        { type: 'time' },
        { type: 'time', settings: { seconds: true } },
        { type: 'group', items: [{ type: 'date' }] },
      ],
    });

    expect(Object.fromEntries(dropped.map(({ path, reason }) => [path, reason]))).toEqual({
      v: 'newer-version',
      mood: 'unknown-field',
      'look.theme': 'wrong-value',
      'look.sparkle': 'unknown-field',
      'look.background.colour': 'wrong-value',
      'packs[1]': 'wrong-value',
      'controls.other': 'wrong-value',
      'widgets[0]': 'unknown-widget',
      'widgets[1].place': 'wrong-value',
      'widgets[1].width': 'wrong-value',
      'widgets[1].tilt': 'unknown-field',
      'widgets[2].settings.type': 'wrong-value',
      'widgets[2].settings.wings': 'unknown-setting',
      'widgets[2].settings.zoom': 'wrong-value',
      'widgets[2].settings.timezone': 'private',
      'widgets[3]': 'unknown-widget',
      'widgets[4].items[0]': 'wrong-value',
      'widgets[5]': 'wrong-value',
    });
  });

  test('keeps the size of a texture within its limits', () => {
    const read = (textureSize: unknown) => {
      const look = { background: { texture: 'grid', textureSize } };

      return readSetup({ v: 1, look }).setup.look?.background;
    };

    expect(read(50)).toEqual({ texture: 'grid', textureSize: 50 });
    expect(read(300)).toEqual({ texture: 'grid', textureSize: 300 });
    expect(read(49)).toEqual({ texture: 'grid' });
    expect(read(301)).toEqual({ texture: 'grid' });
    expect(read('200')).toEqual({ texture: 'grid' });
  });

  test('keeps colours, and only plain ones', () => {
    const look = {
      accent: '#5a4fcf',
      widgetColour: 'rgb(20, 20, 20)',
      theme: 'custom',
      palette: { background: '#1a1b26', accent: '#7aa2f7' },
    };

    expect(readSetup({ v: 1, look }).setup.look).toEqual(look);

    const unsafe = {
      accent: 'rgb(1 2 3)',
      widgetColour: 'url(https://x.test)',
      palette: { background: 'red' },
    };

    expect(readSetup({ v: 1, look: unsafe }).dropped).toHaveLength(3);
  });

  test('refuses recipes and says so', () => {
    const value = { v: 1, widgets: [{ type: 'custom', settings: { recipe: { view: [] } } }] };

    expect(readSetup(value)).toEqual({
      setup: { v: 1 },
      dropped: [{ path: 'widgets[0]', reason: 'recipe' }],
    });
  });

  test('drops addresses that run code and styles that load things', () => {
    const { setup, dropped } = readSetup(
      {
        v: 1,
        widgets: [
          { type: 'embed', settings: { url: 'java\nscript:alert(1)' } },
          { type: 'quicklinks', settings: { links: [{ name: 'x', url: ' JavaScript:alert(1)' }] } },
          { type: 'time', settings: { colour: 'red;background:url(//x.example)' } },
          { type: 'message', settings: { messages: ['Data: ready by five'] } },
        ],
      },
      definitions,
    );

    expect(JSON.stringify(setup)).not.toMatch(/script|url\(/i);
    expect(setup.widgets?.[3]?.settings).toEqual({ messages: ['Data: ready by five'] });
    expect(dropped.map(({ reason }) => reason)).toEqual(['unsafe', 'unsafe']);
  });

  test('keeps to the widget limit, counting group members', () => {
    const items = Array.from({ length: 40 }, () => ({ type: 'date' }));
    const value = {
      v: 1,
      widgets: [
        { type: 'group', items },
        { type: 'group', items },
      ],
    };
    const { setup, dropped } = readSetup(value, definitions);

    const count = setup.widgets!.reduce((total, group) => total + 1 + group.items!.length, 0);

    expect(count).toBe(60);
    expect(dropped.every(({ reason }) => reason === 'too-many')).toBe(true);
  });

  test.each([null, 3, 'text', [], undefined])('reads %j as an empty setup', (value) => {
    expect(readSetup(value).setup).toEqual({ v: 1 });
    expect(readSetup(value).dropped).toEqual([{ path: '', reason: 'not-a-setup' }]);
  });

  test('works without definitions, for places that do not know the settings', () => {
    const value = { v: 1, widgets: [{ type: 'aquarium', settings: { fish: 3 } }] };

    expect(readSetup(value)).toEqual({ setup: value, dropped: [] });
  });
});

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
