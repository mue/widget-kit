import { describe, expect, it } from 'vitest';

import { cleanStyles, readSetup } from '../src/setup';

const clock = '[data-widget-type="time"]';
const kept = (text: string) => cleanStyles(text).styles;

describe('styles', () => {
  it('keeps rules that only change how widgets look', () => {
    const text = `/* big clock */
      ${clock} [data-part="clock"] , [data-widget-type=date] { color: #fff; font-weight: 700; }
      ${clock}:hover { text-shadow: 0 2px 8px rgb(0 0 0 / 40%) !important }`;

    expect(cleanStyles(text)).toEqual({
      dropped: [],
      styles: [
        `${clock} [data-part="clock"], [data-widget-type=date] { color: #fff; font-weight: 700; }`,
        `${clock}:hover { text-shadow: 0 2px 8px rgb(0 0 0 / 40%) !important; }`,
      ].join('\n'),
    });
  });

  it('gives the same text when it is cleaned twice', () => {
    const once = kept(`${clock}{border:1px solid red;--glass:rgb(0 0 0/50%)}`);

    expect(kept(once)).toBe(once);
  });

  it.each([
    ['background: url(https://example.com/a.png)', 'an address'],
    ['background: image-set("a.png" 1x)', 'an image'],
    ['background: src("a")', 'a source'],
    ['background: u\\72l(a)', 'an escape'],
    ['background: ur/**/l(//example.com)', 'a comment inside a word'],
    ['position: fixed', 'a position'],
    ['z-index: 9999', 'a layer'],
    ['content: "Your password"', 'words'],
    ['transform: scale(90)', 'a size change'],
    ['margin: -500px', 'a margin'],
    ['pointer-events: none', 'clicks'],
    ['cursor: none', 'the pointer'],
    ['font-size: 9000px', 'huge text'],
    ['font-size: 300em', 'huge text in other units'],
    ['width: 1e9px', 'a huge exponent'],
    ['width: calc(400px * 400)', 'a sum'],
    ['color: var(--secret)', 'a variable of the page'],
    ['--radius: 4px', 'a variable of the page'],
    ['behavior: x', 'something unknown'],
  ])('leaves out %s, because it has %s', (line) => {
    expect(kept(`${clock} { ${line}; }`)).toBe('');
  });

  it.each([
    'body',
    '*',
    '.modal-content',
    `${clock} ~ div`,
    `${clock} + div`,
    `body:has(${clock})`,
    `${clock}:not(a)`,
    `.x ${clock}`,
    `${clock} input[value^="a"]`,
    '[data-widget-type="settingsButton"]',
    '[data-widget-type="group"] .topicons',
    '[data-widget-type="embed"]',
    '[data-widget="time"]',
  ])('leaves out %s', (selector) => {
    expect(kept(`${selector} { color: red; }`)).toBe('');
  });

  it.each([
    '@import "https://example.com";',
    `@media print { ${clock} { color: red } }`,
    `${clock} { color: red } } body { color: red }`,
    `${clock} { color: red; & body { color: blue } }`,
    '</style><script>alert(1)</script>',
    `${clock} { color: red`,
    'x'.repeat(7000),
  ])('never lets %s out of its rule', (text) => {
    const { styles, dropped } = cleanStyles(text);

    expect(dropped.length).toBeGreaterThan(0);
    expect(styles).not.toMatch(/[@<]|body|import/);
    expect(styles.split('{').length).toBe(styles.split('}').length);
  });

  it('is quick with hostile text', () => {
    const start = performance.now();

    cleanStyles(`${clock}${' .a'.repeat(1900)}! {color:red}`);
    cleanStyles('{'.repeat(6000));
    cleanStyles(`/*${'*'.repeat(5900)}`);

    expect(performance.now() - start).toBeLessThan(500);
  });

  it('cleans the styles of a setup, and says that some are missing', () => {
    const { setup, dropped } = readSetup({
      v: 1,
      look: { styles: `${clock} { color: red; position: fixed; }` },
    });

    expect(setup.look?.styles).toBe(`${clock} { color: red; }`);
    expect(dropped).toEqual([{ path: 'look.styles', reason: 'unsafe' }]);
  });
});
