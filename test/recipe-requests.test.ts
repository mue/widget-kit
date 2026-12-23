import { buildRequests, loadData, newSites, sitesOf, usesClock, type Recipe } from '../src/recipe';

const now = Date.parse('2026-12-23T23:30:00Z');

const recipeFor = (url: string): Recipe => ({
  v: 1,
  options: [
    { key: 'name', type: 'text', label: 'Name' },
    { key: 'place', type: 'place', label: 'Place' },
  ],
  data: { thing: { url } },
  view: { text: '{data.thing}' },
});

const build = (url: string, options = {}, timeZone = 'UTC') => {
  return buildRequests(recipeFor(url), { now, timeZone, options })[0]!;
};

describe('building requests', () => {
  test('encodes options in the path and after the question mark', () => {
    expect(
      build('https://a.example.com/{options.name}?q={options.name}', { name: 'x/y &z=1' }),
    ).toEqual({
      name: 'thing',
      url: 'https://a.example.com/x/y%20%26z%3D1?q=x%2Fy%20%26z%3D1',
      every: 3_600_000,
    });
  });

  test.each(['..', '../admin', 'a/../../b', './a', '%2e%2e/b/..', '/evil.example.org', 'a//b', ''])(
    'does not let %j climb out of its folder',
    (name) => {
      const request = build('https://a.example.com/safe/{options.name}/end', { name });

      expect(request).toEqual({ name: 'thing', missing: ['options.name'] });
    },
  );

  test('never changes the site, whatever the option holds', () => {
    for (const name of ['@evil.example.org', '\\evil', '#x', '?x', ':80', '%00', '\ud800', '。']) {
      const request = build('https://a.example.com/{options.name}', { name });

      expect('url' in request && new URL(request.url).host).toBe('a.example.com');
      expect('url' in request && new URL(request.url).search).toBe('');
    }
  });

  test('says what is missing instead of asking for the wrong thing', () => {
    const address = 'https://a.example.com/?lat={options.place.lat}&q={options.name}';

    expect(build(address)).toEqual({
      name: 'thing',
      missing: ['options.place.lat', 'options.name'],
    });
  });

  test('sends a place to about a kilometre', () => {
    const place = { name: 'Home', lat: 51.507351, lon: -0.127758 };

    expect(
      build('https://a.example.com/?at={options.place.lat},{options.place.lon}', { place }),
    ).toMatchObject({
      url: 'https://a.example.com/?at=51.51,-0.13',
    });
  });

  test('uses the reader’s day', () => {
    const address = 'https://a.example.com/{now | part:date}';

    expect(build(address)).toMatchObject({ url: 'https://a.example.com/2026-12-23' });
    expect(build(address, {}, 'Asia/Tokyo')).toMatchObject({
      url: 'https://a.example.com/2026-12-24',
    });
  });

  test('keeps refreshing within limits even if nobody checked the recipe', () => {
    const recipe = recipeFor('https://a.example.com/');
    recipe.data!.thing!.every = 0.01;

    expect(buildRequests(recipe, { now })).toMatchObject([{ every: 300_000 }]);
  });
});

describe('the sites a recipe contacts', () => {
  const recipe: Recipe = {
    v: 1,
    data: { a: { url: 'https://api.example.com/x' }, b: { url: 'https://other.example.com/y' } },
    images: ['images.example.com'],
    view: [
      { image: 'https://static.example.com/logo.png', alt: 'Logo' },
      { list: { image: '{item.picture}', alt: 'One' }, each: '{data.a}' },
      { link: 'https://click.example.com', text: 'Read more' },
    ],
  };

  test('are the data and the pictures, but not links', () => {
    expect(sitesOf(recipe)).toEqual([
      'api.example.com',
      'images.example.com',
      'other.example.com',
      'static.example.com',
    ]);
  });

  test('can be compared after an update', () => {
    const updated = { ...recipe, data: { a: { url: 'https://new.example.com/{now | part:day}' } } };

    expect(newSites(recipe, updated)).toEqual(['new.example.com']);
    expect(newSites(updated, updated)).toEqual([]);
  });
});

test('knows whether a widget changes with the time', () => {
  const clock = (text: string) => usesClock({ v: 1, view: { stack: [{ text }] } });

  expect(clock('{now | time}')).toBe(true);
  expect(clock('{data.x | relative}')).toBe(true);
  expect(clock('{data.x | date}')).toBe(false);
});

describe('loading data', () => {
  const answer = (body: BodyInit, init?: ResponseInit) => async () => new Response(body, init);
  const address = 'https://a.example.com/';

  test('asks without cookies, referrer or redirects', async () => {
    const calls: RequestInit[] = [];

    const send = async (_url: string, init: RequestInit) => {
      calls.push(init);
      return new Response('{"ok":true}');
    };

    expect(await loadData(address, { fetch: send })).toEqual({ ok: true });
    expect(calls[0]).toMatchObject({
      method: 'GET',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      redirect: 'error',
    });
    expect(calls[0]!.headers).toBeUndefined();
  });

  test.each([
    ['refused', answer('no', { status: 500 })],
    ['busy', answer('no', { status: 429 })],
    ['not-json', answer('<html>')],
    ['too-big', answer(`"${'a'.repeat(1024 * 1024)}"`)],
    ['offline', () => Promise.reject(new TypeError('Failed to fetch'))],
  ])('says when an answer is %s', async (code, send) => {
    await expect(loadData(address, { fetch: send })).rejects.toMatchObject({
      name: 'LoadError',
      code,
    });
  });

  test('refuses a private address', async () => {
    await expect(loadData('https://192.168.0.1/')).rejects.toMatchObject({ code: 'address' });
  });

  test('gives up after ten seconds', async () => {
    vi.useFakeTimers();

    const send = (_url: string, { signal }: RequestInit) => {
      return new Promise<Response>((_resolve, reject) => {
        signal!.addEventListener('abort', () => reject(new Error('aborted')));
      });
    };

    const loading = expect(loadData(address, { fetch: send })).rejects.toMatchObject({
      code: 'slow',
    });

    await vi.advanceTimersByTimeAsync(10_000);
    await loading;
    vi.useRealTimers();
  });
});
