import { readdirSync, readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import type { CustomItem } from '../src/item';
import { evaluateRecipe, ICON_NAMES, type Drawn } from '../src/recipe';
import { WidgetIcon, WidgetView } from '../src/view';
import { lineThrough } from '../src/view/charts';
import { wordsIn } from './fixtures/words';

const FOLDER = new URL('../examples/', import.meta.url);
const read = <T>(path: string) => JSON.parse(readFileSync(new URL(path, FOLDER), 'utf8')) as T;
const names = readdirSync(new URL('custom/', FOLDER));

const draw = (view: Drawn, props = {}) => {
  return renderToStaticMarkup(createElement(WidgetView, { view, ...props }));
};

const escaped = (text: string) => {
  return text.replaceAll('&', '&amp;').replaceAll("'", '&#x27;').replaceAll('"', '&quot;');
};

const stackOf = (...blocks: Drawn[]): Drawn => {
  return { type: 'stack', blocks, gap: 'normal', align: 'start' };
};

describe('drawing a widget', () => {
  test.each(names)('%s shows every word it should', (name) => {
    const { recipe } = read<CustomItem>(`custom/${name}`);
    const { now, ...answers } = read<{ now: string; data: Record<string, unknown> }>(
      `responses/${name}`,
    );
    const { view } = evaluateRecipe(recipe, {
      now: Date.parse(now),
      language: 'en-GB',
      ...answers,
    });
    const html = draw(view!);

    for (const word of wordsIn(view)) {
      expect(html).toMatch(
        new RegExp(
          `(<bdi>|aria-label=")${escaped(word).replaceAll(/[$()*+.?[\\\]^{|}/]/g, '\\$&')}(</bdi>|")`,
        ),
      );
    }
  });

  test.each(ICON_NAMES)('there is a drawing of %s', (name) => {
    expect(renderToStaticMarkup(createElement(WidgetIcon, { name }))).toContain('<svg');
  });

  test('a picture holds its space, and says nothing about the page it is on', () => {
    const html = draw({
      type: 'image',
      address: 'https://images.example.com/dog.jpg',
      alt: 'A dog',
      size: 'large',
      shape: 'rounded',
    });

    expect(html).toContain('aspect-[4/3]');
    expect(html).toContain('alt="A dog"');
    expect(html).toContain('referrerPolicy="no-referrer"');
  });

  test('pictures and links can be swapped', () => {
    const image = ({ alt }: { alt: string }) => createElement('i', null, alt);
    const link = ({ href }: { href: string }) => createElement('b', null, href);

    const html = draw(
      stackOf(
        {
          type: 'image',
          address: 'https://images.example.com/dog.jpg',
          alt: 'A dog',
          size: 'small',
          shape: 'round',
        },
        { type: 'link', address: 'https://example.com/', text: 'More', size: 'small' },
      ),
      { image, link },
    );

    expect(html).toContain('<i>A dog</i>');
    expect(html).toContain('<b>https://example.com/</b>');
    expect(html).not.toMatch(/<img|<a /);
  });

  test('links open safely in a new tab', () => {
    const html = draw({
      type: 'link',
      address: 'https://example.com/',
      text: 'More',
      size: 'normal',
    });

    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain('target="_blank"');
  });

  test('bars and charts are described', () => {
    const html = draw(
      stackOf(
        { type: 'progress', percent: 41.6, label: 'The year', tone: 'normal' },
        { type: 'spark', points: [1, 3, 2], label: 'The week', tone: 'good' },
      ),
    );

    expect(html).toContain('role="progressbar" aria-label="The year"');
    expect(html).toContain('aria-valuenow="42"');
    expect(html).toContain('role="img" aria-label="The week"');
  });

  test('squares are one picture with a few paths, however many there are', () => {
    const html = draw({
      type: 'squares',
      shades: Array.from({ length: 371 }, (_, index) => index % 5),
      rows: 7,
      skip: 3,
      label: 'The year',
      tone: 'good',
    });

    expect(html).toContain('role="img" aria-label="The year"');
    expect(html.match(/<path/g)).toHaveLength(5);
    expect(html.match(/M\d/g)).toHaveLength(371 + 296);
    expect(html).toContain('viewBox="0 -1 538 70"');
    expect(html).toContain('--squares-some:258 / 70');
  });

  test('a flat chart is a line through the middle', () => {
    expect(lineThrough([5, 5, 5])).toBe('0.00,16.00 50.00,16.00 100.00,16.00');
    expect(lineThrough([0, 10])).toBe('0.00,30.00 100.00,2.00');
  });

  test('a block from a newer version shows nothing', () => {
    expect(draw(stackOf({ type: 'hologram' } as unknown as Drawn))).not.toContain('hologram');
  });
});
