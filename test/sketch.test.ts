import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { sketchSetup } from '../src/sketch';
import { SetupSketch } from '../src/sketch-view';
import { typicalSetups } from './fixtures/setups';

const screen = { width: 1000, height: 800 };
const boxOf = (type: string, setup: Parameters<typeof sketchSetup>[0]) => {
  return sketchSetup(setup, screen).boxes.find((box) => box.type === type)!;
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

    expect(time.y).toBe(greeting.y + greeting.height + 16);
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

    expect(alone.height).toBe(76);
    expect(boxOf('quote', silent).height).toBe(40);
    expect(boxOf('quote', both).height).toBe(40);
    expect(boxOf('quoteInfo', both)).toMatchObject({ kind: 'card', height: 58 });
    expect(boxOf('quoteInfo', both).y).toBe(boxOf('quote', both).y + 56);
  });

  test('is one labelled picture to a screen reader', () => {
    const markup = renderToStaticMarkup(
      createElement(SetupSketch, { setup: typicalSetups.study!, label: 'Study corner' }),
    );

    expect(markup).toContain('role="img" aria-label="Study corner"');
    expect(markup).toContain('background:#1f2937');
    expect(markup.match(/<rect/g)).toHaveLength(5);
  });

  test('shows a look on sample widgets, in its own colours', () => {
    const look = {
      accent: '#5a4fcf',
      widgetColour: '#20352a',
      surface: { background: 'solid', colour: '#fdf6ec', radius: 4, border: 0 },
    };

    const markup = renderToStaticMarkup(
      createElement(SetupSketch, { setup: { v: 1, look }, label: 'Theme' }),
    );

    expect(markup).toContain('--card:#fdf6ec');
    expect(markup).toContain('--border:transparent');
    expect(markup).toContain('color:#20352a');
    expect(markup).toContain('fill="#5a4fcf"');
    expect(markup).toContain('rx="4"');
    expect(sketchSetup({ v: 1 }).boxes).toHaveLength(0);
  });
});
