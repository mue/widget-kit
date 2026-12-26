import { createSetup, findContent, type SetupState, type StateWidget } from '#kit/setup';
import { definitions } from '../fixtures/definitions';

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
