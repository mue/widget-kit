import { readdirSync, readFileSync } from 'node:fs';

import { checkWidgetItem, type CustomItem } from '../src/item';
import { buildRequests, evaluateRecipe } from '../src/recipe';
import { encodeSetup } from '../src/link';
import type { ReadyItem } from '../src/item';
import { definitions } from './fixtures/definitions';
import { wordsIn } from './fixtures/words';

const FOLDER = new URL('../examples/', import.meta.url);
const read = <T>(path: string) => JSON.parse(readFileSync(new URL(path, FOLDER), 'utf8')) as T;
const names = (folder: string) =>
  readdirSync(new URL(folder, FOLDER)).map((file) => file.replace('.json', ''));

type Response = { now: string; data: Record<string, unknown>; saved?: unknown };

const EXPECTED: Record<string, string[]> = {
  'crypto-price': ['Bitcoin', '£36,756.00', '-1.5%', 'Powered by CoinGecko'],
  'exchange-rate': ['£1.00', '€1.20', '1 GBP = 1.1954 EUR'],
  'github-project': ['mue/mue', '777', 'Stars', '91', 'Forks', '25', 'Open issues'],
  'github-contributions': ['octocat', '1,126 contributions in the last year'],
  'npm-downloads': ['react', 'Downloads in the last week'],
  'next-f1-race': [
    'Next race',
    'Miami Grand Prix',
    'Miami International Autodrome, USA',
    '5 days, 8 hours',
    'Canadian Grand Prix',
  ],
  'london-tube-status': [
    'Bakerloo',
    'Good Service',
    'Central',
    'Minor Delays',
    'Powered by TfL Open Data',
  ],
  'air-quality': ['London', '35', 'Fair', '0', 'Low'],
  'sunrise-and-sunset': ['Sunrise', '08:04', 'Sunset', '15:54', '7.8 hours of daylight'],
  'next-bank-holiday': ['Next bank holiday', 'Christmas Day', '2 days'],
  'on-this-day': ['On 23 Dec', '2008', '1997'],
  'space-station': ['41.5°', '66.0°', '422 km', '27,587 km/h', 'At 21:46, in darkness'],
  'latest-earthquakes': ['4.5', '96 km S of Adak, Alaska', '1 hour ago'],
  'dog-photo': ['From Dog CEO'],
  'cat-fact': ['Cat fact'],
  'daily-focus': ['Today', 'Finish the report', 'Clear'],
  'daily-checklist': ['Stretch', 'Drink some water', 'Go outside'],
  'habit-tracker': ['Read for ten minutes', 'Streak: 3', 'Wednesday', 'Wed'],
  'water-counter': ['3 / 8', 'Drink a glass', 'Take one back'],
  'year-progress': ['This year', '9 days left', '98%'],
};

describe('custom examples', () => {
  test('are all here', () => {
    expect(names('custom').toSorted()).toEqual(Object.keys(EXPECTED).toSorted());
  });

  test.each(Object.keys(EXPECTED))('%s is right and shows what it should', (name) => {
    const { recipe, ...about } = read<CustomItem>(`custom/${name}.json`);
    const { now, data, saved } = read<Response>(`responses/${name}.json`);
    const surroundings = { now: Date.parse(now), language: 'en-GB', timeZone: 'Europe/London' };

    expect(checkWidgetItem({ ...about, recipe }).problems).toEqual([]);
    expect(
      buildRequests(recipe, surroundings).map((request) => ['url' in request, request.name]),
    ).toEqual(Object.keys(data).map((source) => [true, source]));

    const { view } = evaluateRecipe(recipe, { ...surroundings, data, saved });

    expect(wordsIn(view)).toEqual(expect.arrayContaining(EXPECTED[name]!));
  });

  test.each(Object.keys(EXPECTED))('%s has nothing odd to say before its data arrives', (name) => {
    const { recipe } = read<CustomItem>(`custom/${name}.json`);
    const { view } = evaluateRecipe(recipe, { now: 0, language: 'ar', timeZone: 'UTC' });

    expect(wordsIn(view).join(' ')).not.toMatch(/undefined|null|NaN|\[object|Invalid/);
  });

  test('the tube can show only lines with problems', () => {
    const { recipe } = read<CustomItem>('custom/london-tube-status.json');
    const { data } = read<Response>('responses/london-tube-status.json');
    const show = (lines: unknown) =>
      wordsIn(evaluateRecipe(recipe, { now: 0, data: { lines }, options: { all: false } }).view);

    expect(show(data.lines)).toEqual([
      'Central',
      'Minor Delays',
      'Metropolitan',
      'Minor Delays',
      'Powered by TfL Open Data',
    ]);
    expect(show((data.lines as unknown[]).slice(0, 1))[0]).toBe('Good service on every line.');
  });
});

describe('ready-made examples', () => {
  test.each(names('ready'))('%s only uses settings that exist, and fits in a link', (name) => {
    const item = read<ReadyItem>(`ready/${name}.json`);

    expect(checkWidgetItem(item, definitions).problems).toEqual([]);
    expect(encodeSetup({ v: 1, widgets: item.items }).length).toBeLessThan(250);
  });

  test('there are five', () => {
    expect(names('ready')).toHaveLength(5);
  });
});
