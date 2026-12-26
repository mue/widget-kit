import { FORMATTERS } from '#kit/recipe/formatters/index';
import { createContext } from '#kit/recipe/template/context';
import { resolveText } from '#kit/recipe/template/resolve';

const now = Date.parse('2026-12-23T12:00:00Z');

const run = (template: string, data = {}, surroundings = {}) => {
  return resolveText(
    template,
    createContext({ now, language: 'en-GB', timeZone: 'Europe/London', ...surroundings }, {}, data),
  );
};

const plain = (text: string) => text.toLowerCase().replaceAll(/\s/g, ' ');

describe('formatters', () => {
  test.each(FORMATTERS)('$name does what its example says', ({ example }) => {
    expect(plain(run(example.template, example.data))).toBe(plain(example.gives));
  });

  test.each(FORMATTERS)(
    '$name gives nothing sensible instead of failing',
    ({ name, args = [] }) => {
      const odd = [
        undefined,
        null,
        '',
        'x',
        -1,
        1e308,
        NaN,
        true,
        [],
        [null],
        {},
        { a: 1 },
        '\ud800',
      ];
      const given = args.map(() => ':data.other').join('');

      for (const value of odd) {
        for (const other of odd) {
          const text = run(`{data.value | ${name}${given}}`, { value, other });

          expect(text).not.toMatch(/undefined|NaN|Infinity|Invalid|\[object/);
        }
      }
    },
  );
});

describe('numbers', () => {
  test('follow the language', () => {
    expect(plain(run('{data.x | currency:EUR}', { x: 1234.5 }, { language: 'de' }))).toBe(
      '1.234,50 €',
    );
    expect(run('{data.x | number:1}', { x: '1234.55' }, { language: 'fr' })).toMatch(/^1.234,6$/);
  });

  test('keep small prices readable', () => {
    expect(run('{data.x | currency:USD}', { x: 0.00451 })).toBe('US$0.0045');
  });

  test('do sums with other values', () => {
    expect(
      run('{data.a | minus:data.b | divide:data.b | times:100 | percent:0:sign}', { a: 3, b: 2 }),
    ).toBe('+50%');
    expect(run('{data.a | divide:0}', { a: 3 })).toBe('');
  });
});

describe('dates', () => {
  test.each([
    [1_798_027_200, '12:00'],
    [1_798_027_200_000, '12:00'],
    ['2026-12-23T13:30:00+01:00', '12:30'],
    ['2026-12-23T07:15', '07:15'],
    ['2026-12-23', ''],
    ['half past nine', ''],
  ])('reads %j', (value, expected) => {
    expect(run('{data.x | time}', { x: value })).toBe(expected);
  });

  test('a day stays the same day everywhere', () => {
    const timeZone = 'America/Los_Angeles';

    expect(run('{data.x | date:full}', { x: '2026-12-25' }, { timeZone })).toMatch(
      /^Friday,? 25 December 2026$/,
    );
    expect(run('{data.x | countdown}', { x: '2026-12-25' }, { timeZone })).toBe('2 days');
  });

  test.each([
    ['2026-12-23T12:00:20Z', '1 minute'],
    ['2026-12-23T15:20:00Z', '3 hours, 20 minutes'],
    ['2026-12-25T13:00:00Z', '2 days, 1 hour'],
    ['2026-12-25T12:20:00Z', '2 days'],
    ['2026-12-22T12:00:00Z', ''],
    ['2026-12-23', 'today'],
    ['2026-12-22', ''],
  ])('counts down to %s', (value, expected) => {
    expect(run('{data.x | countdown}', { x: value })).toBe(expected);
  });

  test.each([
    ['2026-12-23T11:15:00Z', '45 minutes ago'],
    ['2026-12-20', '3 days ago'],
    ['2027-06-01', 'in 5 months'],
    ['2020-12-23', '6 years ago'],
  ])('says how far away %s is', (value, expected) => {
    expect(run('{data.x | relative}', { x: value })).toBe(expected);
  });

  test('can use a twelve hour clock', () => {
    expect(plain(run('{now | time}', {}, { hour12: true }))).toBe('12:00 pm');
  });

  test('handle clock changes', () => {
    const before = Date.parse('2027-03-27T12:00:00Z');

    expect(run('{data.x | countdown}', { x: '2027-03-28T12:00' }, { now: before })).toBe(
      '23 hours',
    );
  });

  test('periods start on Monday and use the reader’s time zone', () => {
    const sunday = Date.parse('2026-12-27T23:30:00Z');

    expect(run('{now | end:week | part:date}', {}, { now: sunday })).toBe('2026-12-28');
    expect(run('{now | end:week | part:date}', {}, { now: sunday, timeZone: 'Asia/Tokyo' })).toBe(
      '2027-01-04',
    );
  });
});
