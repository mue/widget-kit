import { encodeSetup, pictureCode, readPicture, readShare, ShareError, shareUrl } from '#kit/link';
import type { Setup } from '#kit/setup';
import { createRandom } from '../fixtures/random';
import { typicalSetups } from '../fixtures/setups';

const full: Setup = {
  v: 1,
  name: 'Study corner',
  look: { theme: 'dark', styles: '[data-widget-type="time"] { color: #20352a; }' },
  packs: ['8d3f0a91c2b7'],
  widgets: [
    {
      type: 'time',
      place: 'center',
      settings: { zoom: 150, name: 'Home', type: 'world', cities: [{ zone: 'Europe/London' }] },
    },
    {
      type: 'group',
      place: ['right', 24, 0],
      settings: { description: 'Secret', direction: 'row' },
      items: [
        { type: 'todo', width: 320, settings: { name: 'Mine', hideCompleted: true } },
        { type: 'countdown', settings: { name: 'Exams', date: '2027-05-10', style: 'plain' } },
      ],
    },
    { type: 'custom', settings: { recipe: '5c0de1a4b2f3', options: { town: 'Leeds' }, zoom: 80 } },
    { type: 'greeting', settings: { messages: { morning: 'Hi' }, colour: 'red;x', zoom: 9000 } },
  ],
};

describe('the picture in a link', () => {
  test('holds only the layout, the look, the kinds of widget and the name', () => {
    expect(readPicture(pictureCode(full))).toEqual({
      v: 1,
      name: 'Study corner',
      look: { theme: 'dark' },
      widgets: [
        { type: 'time', place: 'center', settings: { zoom: 150, type: 'world' } },
        {
          type: 'group',
          place: ['right', 24, 0],
          settings: { direction: 'row' },
          items: [
            { type: 'todo', width: 320, settings: { hideCompleted: true } },
            { type: 'countdown', settings: { style: 'plain' } },
          ],
        },
        { type: 'custom', settings: { zoom: 80 } },
        { type: 'greeting' },
      ],
    });
  });

  test('cleans a code someone made by hand', () => {
    expect(readPicture(encodeSetup(full))).toEqual(readPicture(pictureCode(full)));
    expect(() => readPicture('nonsense')).toThrow(ShareError);
    expect(() => readPicture('1'.repeat(1001))).toThrow(ShareError);
  });

  test.each(Object.entries(typicalSetups))('changes nothing about reading %s', (_name, setup) => {
    const code = encodeSetup(setup);
    const link = shareUrl(code, pictureCode(setup));

    expect(link).toMatch(/^https:\/\/share\.muetab\.com\/\?(see=[\w-]+#)?[\w-]+$/);
    expect(link.endsWith(code)).toBe(true);
    expect(readShare(link)).toEqual(readShare(shareUrl(code)));
    expect(readShare(`Look: ${link} it’s great`).setup).toEqual(setup);
  });

  test('is left out when there is nothing to draw or it would be too long', () => {
    const { next } = createRandom(3);
    const colour = () => `#${(0x100000 + next(0xe00000)).toString(16)}`;

    const widgets = Array.from({ length: 60 }, () => ({
      type: 'time',
      place: ['top-left', next(1000), next(1000)] as ['top-left', number, number],
      settings: { colour: colour(), surface: { custom: true, colour: colour() } },
    }));

    expect(pictureCode({ v: 1, name: 'Empty' })).toBe('');
    expect(pictureCode({ v: 1, widgets })).toBe('');
    expect(shareUrl('1abc', '')).toBe('https://share.muetab.com/#1abc');
  });

  test('still opens as a layout when the rest of the link was lost', () => {
    const [start = ''] = shareUrl(encodeSetup(full), pictureCode(full)).split('#');

    expect(readShare(start).setup.widgets).toHaveLength(4);
  });
});

describe('a link that carries its code once', () => {
  const code = encodeSetup({ v: 1, look: { theme: 'dark' } });
  const link = shareUrl(code, code);

  test('has no second copy', () => {
    expect(link).toBe(`https://share.muetab.com/?${code}`);
  });

  test.each([
    link,
    `${link}&utm_source=chat`,
    `https://muetab.com/share?${code}`,
    `see this ${link}`,
  ])('opens from %s', (pasted) => {
    expect(readShare(pasted).setup.look).toEqual({ theme: 'dark' });
  });
});
