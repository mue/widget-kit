import { deflateSync, strToU8 } from 'fflate/browser';

import { decodeSetup, encodeSetup, readShare, ShareError, shareUrl } from '../src/link';
import { toBase64Url } from '../src/link/base64url';
import { DICTIONARY_1 } from '../src/link/dictionary-1';
import type { Setup } from '../src/setup';
import { createRandom } from './fixtures/random';
import { goldenCodes } from './fixtures/golden-codes';
import { singleWidgets, typicalSetups } from './fixtures/setups';

const all = Object.entries({ ...typicalSetups, ...singleWidgets });

const codeFor = (text: string | Uint8Array) => {
  const bytes = typeof text === 'string' ? strToU8(text) : text;

  return `1${toBase64Url(deflateSync(bytes, { level: 9, dictionary: strToU8(DICTIONARY_1) }))}`;
};

const errorFrom = (run: () => unknown) => {
  try {
    run();
  } catch (error) {
    return error;
  }

  return null;
};

const errorCode = (text: string) => (errorFrom(() => readShare(text)) as ShareError | null)?.code;

describe('share codes', () => {
  test.each(all)('%s survives a round trip', (_name, setup) => {
    expect(decodeSetup(encodeSetup(setup))).toEqual({ setup, dropped: [] });
  });

  test.each(goldenCodes)('the released code for $name still opens', ({ code, setup }) => {
    expect(decodeSetup(code).setup).toEqual(setup);
  });

  test.each(Object.entries(typicalSetups))('%s stays under 250 characters', (_name, setup) => {
    expect(encodeSetup(setup).length).toBeLessThan(250);
  });

  test.each(Object.entries(singleWidgets))('one %s stays under 60 characters', (_name, setup) => {
    expect(encodeSetup(setup).length).toBeLessThan(60);
  });

  test('never carries a recipe', () => {
    const setup: Setup = {
      v: 1,
      widgets: [{ type: 'custom', settings: { recipe: { view: { text: 'Hello' } } } }],
    };

    expect(decodeSetup(encodeSetup(setup)).setup).toEqual({ v: 1 });
    expect(decodeSetup(codeFor(JSON.stringify(setup))).dropped).toEqual([
      { path: 'widgets[0]', reason: 'recipe' },
    ]);
  });

  test('refuses to make a link that could not be opened', () => {
    const { next } = createRandom(1);
    const text = Array.from({ length: 1900 }, () => String.fromCodePoint(0x4e00 + next(20_000)));

    const widgets = Array.from({ length: 5 }, () => ({
      type: 'message',
      settings: { messages: [text.toSorted(() => next(3) - 1).join('')] },
    }));

    expect(errorFrom(() => encodeSetup({ v: 1, widgets }))).toMatchObject({ code: 'too-big' });
  });
});

describe('reading what someone pasted', () => {
  const setup = typicalSetups.classic!;
  const code = encodeSetup(setup);

  test.each([
    ['a link', shareUrl(code)],
    ['a bare code', code],
    ['a link in a sentence', `Look at this: ${shareUrl(code)} it’s great`],
    ['a link in brackets', `<${shareUrl(code)}>.`],
    ['a code with stray spaces', `  ${code.slice(0, 9)} \n ${code.slice(9)}  `],
    ['a link broken over two lines', `${shareUrl(code).slice(0, 40)}\n${shareUrl(code).slice(40)}`],
    ['a demo link', `https://demo.muetab.com/?nointro=true#/share/${code}`],
    ['an extension link', `chrome-extension://abcdef/newtab.html#/share/${code}?from=menu`],
    ['a link with a named code', `https://muetab.com/#setup=${code}`],
  ])('opens %s', (_name, text) => {
    expect(readShare(text).setup).toEqual(setup);
  });

  test.each([
    ['', 'empty'],
    ['   ', 'empty'],
    ['https://share.muetab.com/', 'empty'],
    ['https://share.muetab.com/#', 'empty'],
    ['hello there', 'not-a-link'],
    ['https://example.com/#section', 'not-a-link'],
    [`9${code.slice(1)}`, 'newer'],
    [code.slice(0, 20), 'broken'],
    ['1', 'broken'],
    ['1A', 'broken'],
    ['1'.repeat(9000), 'too-long'],
    ['x'.repeat(100_000), 'too-long'],
  ])('explains what is wrong with %.40j', (text, expected) => {
    expect(errorCode(text)).toBe(expected);
  });

  test('messages are plain sentences', () => {
    const error = errorFrom(() => readShare('2abc')) as ShareError;

    expect(error).toBeInstanceOf(ShareError);
    expect(error.message).toBe(
      'This link was made with a newer version of Mue. Update Mue and try again.',
    );
  });
});

describe('hostile codes', () => {
  test('a decompression bomb is refused', () => {
    const code = codeFor(new Uint8Array(5_000_000).fill(32));

    expect(code.length).toBeLessThan(8192);
    expect(errorCode(code)).toBe('broken');
  });

  test.each([
    ['lists', `{"look":${'['.repeat(30_000)}${']'.repeat(30_000)}}`],
    ['objects', `{"look":${'{"a":'.repeat(10_000)}1${'}'.repeat(10_000)}}`],
    [
      'settings',
      `{"widgets":[{"type":"x","settings":${'{"a":'.repeat(9000)}1${'}'.repeat(9000)}}]}`,
    ],
  ])('deep nesting in %s does no harm', (_name, text) => {
    expect(() => decodeSetup(codeFor(text))).not.toThrow();
  });

  test('prototype keys change nothing', () => {
    const text = `{"__proto__":{"polluted":1},"look":{"__proto__":{"theme":"dark"},"constructor":{"prototype":{"polluted":1}}},"widgets":[{"type":"time","settings":{"__proto__":{"polluted":1},"zoom":50}},{"type":"__proto__"},{"type":"constructor"}]}`;
    const { setup } = decodeSetup(codeFor(text));

    expect(({} as { polluted?: number }).polluted).toBeUndefined();
    expect(JSON.stringify(setup)).not.toContain('polluted');
    expect(Object.getPrototypeOf(setup.widgets![0]!.settings)).toBe(Object.prototype);
    expect(setup.look).toBeUndefined();
  });

  test('odd numbers and broken text are cleaned', () => {
    const text = String.raw`{"name":"\ud800","widgets":[{"type":"time","width":1e999,"place":["top",1e300,0],"settings":{"a":1e999,"b":"\udc00","c":1e20}}]}`;
    const { setup } = decodeSetup(codeFor(text));

    expect(setup).toEqual({
      v: 1,
      name: '\ufffd',
      widgets: [{ type: 'time', settings: { b: '\ufffd' } }],
    });
  });

  test('random and damaged codes only ever fail with a ShareError', () => {
    const { next } = createRandom(42);
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
    const letter = () => letters[next(letters.length)]!;
    const codes = all.map(([, setup]) => encodeSetup(setup));

    for (let round = 0; round < 2000; round += 1) {
      const damaged = [...codes[next(codes.length)]!];

      const text =
        round % 3 === 0
          ? `1${Array.from({ length: next(400) }, letter).join('')}`
          : damaged
              .with(next(damaged.length), letter())
              .slice(0, next(4) ? undefined : next(200))
              .join('');

      const error = errorFrom(() => readShare(text));

      expect(error === null || error instanceof ShareError).toBe(true);
    }
  }, 30_000);
});
