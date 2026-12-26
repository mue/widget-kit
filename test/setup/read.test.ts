import { readSetup } from '#kit/setup';
import { definitions } from '../fixtures/definitions';
import { typicalSetups } from '../fixtures/setups';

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
