import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import type { Setup } from '#kit/setup';
import { screenFor, sketchSetup } from '#kit/sketch';
import { drawSetup, SetupSketch } from '#kit/sketch-view';
import { typicalSetups } from '../fixtures/setups';

const screen = { width: 1000, height: 800 };
const boxOf = (type: string, setup: Parameters<typeof sketchSetup>[0]) => {
  return sketchSetup(setup, screen).boxes.find((box) => box.type === type)!;
};

const draw = (setup: Setup) => {
  return renderToStaticMarkup(createElement(SetupSketch, { setup, label: 'Setup' }));
};

describe('sketching a setup', () => {
  test('measures from the corner a widget is pinned to', () => {
    const setup = {
      v: 1,
      widgets: [
        {
          type: 'notes',
          width: 200,
          height: 100,
          place: ['bottom-right', 20, 30] as ['bottom-right', number, number],
        },
      ],
    };

    expect(boxOf('notes', setup)).toMatchObject({ x: 780, y: 670, width: 200, height: 100 });
  });

  test('stacks a column in order, in the middle of the screen', () => {
    const setup = {
      v: 1,
      widgets: [{ type: 'greeting' }, { type: 'time', settings: { zoom: 200 } }],
    };
    const [greeting, time] = [boxOf('greeting', setup), boxOf('time', setup)];

    expect(time.y).toBe(greeting.y + greeting.height + 20);
    expect(time.width).toBe(600);
    expect(time.x + time.width / 2).toBe(500);
  });

  test('draws group members inside their group', () => {
    const { boxes } = sketchSetup(typicalSetups.study!, screen);
    const [group, ...rest] = boxes.filter(({ type }) => type !== 'time');

    for (const box of rest) {
      expect(box.x).toBeGreaterThanOrEqual(group!.x);
      expect(box.y + box.height).toBeLessThanOrEqual(group!.y + group!.height);
    }
  });

  test.each(Object.entries(typicalSetups))('keeps %s on the screen', (_name, setup) => {
    for (const { x, y, width, height } of sketchSetup(setup).boxes) {
      expect(x >= 0 && y >= 0 && x + width <= 1440 && y + height <= 900).toBe(true);
    }
  });

  test('leaves room for the author in a quote until the author is a widget', () => {
    const quote = { type: 'quote' };
    const alone = boxOf('quote', { v: 1, widgets: [quote] });
    const silent = { v: 1, widgets: [{ ...quote, settings: { authorDetails: false } }] };
    const both = { v: 1, widgets: [quote, { type: 'quoteInfo' }] };

    expect(alone.height).toBe(110);
    expect(boxOf('quote', silent).height).toBe(34);
    expect(boxOf('quote', both).height).toBe(34);
    expect(boxOf('quoteInfo', both)).toMatchObject({ kind: 'card', height: 56 });
    expect(boxOf('quoteInfo', both).y).toBe(boxOf('quote', both).y + 54);
  });

  test('is one labelled picture to a screen reader', () => {
    const markup = draw(typicalSetups.study!);

    expect(markup).toContain('role="img" aria-label="Setup"');
    expect(markup).toContain('background:#1f2937');
    expect(markup).toContain('Book the train');
    expect(markup).toContain('10:09');
  });

  test('never shows what someone wrote', () => {
    const { links, family, study } = typicalSetups;
    const markup = [links, family, study].map((setup) => draw(setup!)).join('');

    expect(markup).not.toMatch(/GitHub|Priya|Mum|Exams|Study/);
  });

  test('shows a look on sample widgets, in its own colours', () => {
    const look = {
      accent: '#5a4fcf',
      widgetColour: '#20352a',
      widgetFont: { family: 'Bitter' },
      surface: { background: 'solid', colour: '#fdf6ec', radius: 4, border: 0 },
    };

    const markup = draw({ v: 1, look });

    expect(markup).toContain('background:rgba(253, 246, 236, 1)');
    expect(markup).toContain('color:#20352a');
    expect(markup).toContain('background:rgb(90, 79, 207)');
    expect(markup).toContain('Bitter');
    expect(sketchSetup({ v: 1 }).boxes).toHaveLength(0);
  });

  test('draws no box at all without a background', () => {
    const widgets = [{ type: 'todo' }, { type: 'search' }, { type: 'settingsButton' }];
    const markup = draw({ v: 1, look: { surface: { background: 'none' } }, widgets });

    expect(markup).not.toMatch(/backdrop-filter|box-shadow|rgba\(0, 0, 0, 0\.7\)/);
    expect(draw({ v: 1, look: { theme: 'dark' }, widgets })).toMatch(/rgba\(0, 0, 0, 0\.7\)/);
  });

  test('gives one widget its own surface and colour', () => {
    const surface = { custom: true, background: 'solid', colour: '#112233' };
    const settings = { surface, colour: '#ffcc00', type: 'compact' };
    const markup = draw({ v: 1, look: {}, widgets: [{ type: 'weather', settings }] });

    expect(markup).toContain('background:rgba(17, 34, 51, 1)');
    expect(markup).toContain('color:#ffcc00');
  });

  test('is drawn in plain colours and lengths for a picture maker', () => {
    const drawn = drawSetup(typicalSetups.news!, { shade: 'dark' });

    expect(renderToStaticMarkup(drawn)).not.toMatch(/var\(|color-mix|cqw/);
  });

  test('makes room for a page with more on it, and comes close to one widget', () => {
    const tall = Array.from({ length: 8 }, () => ({ type: 'todo', place: 'left' as const }));

    expect(screenFor({ v: 1, widgets: [{ type: 'time', place: 'center' }] })).toEqual({
      width: 1440,
      height: 900,
    });

    expect(screenFor({ v: 1, widgets: tall }).height).toBe(1600);
    expect(screenFor({ v: 1, widgets: [{ type: 'countdown' }] }).width).toBeLessThan(500);
  });
});
