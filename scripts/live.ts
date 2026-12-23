import { readdirSync, readFileSync } from 'node:fs';

import type { CustomItem } from '../src/item';
import { buildRequests, evaluateRecipe, imageSitesOf, loadData } from '../src/recipe';
import { wordsIn } from '../test/fixtures/words';

const FOLDER = new URL('../examples/custom/', import.meta.url);
const ORIGIN = 'chrome-extension://bngmbednanpcfochchhgbkookpiaiaid';
const HEADERS = { Origin: ORIGIN, 'User-Agent': 'mue-widget-kit-check/1.0' };

async function send(url: string, init: RequestInit) {
  const response = await fetch(url, { ...init, headers: HEADERS });
  const allowed = response.headers.get('access-control-allow-origin');

  if (allowed !== '*' && allowed !== ORIGIN) {
    throw new Error(`${url} does not allow extensions to read it`);
  }

  return response;
}

async function check(file: string) {
  const { recipe } = JSON.parse(readFileSync(new URL(file, FOLDER), 'utf8')) as CustomItem;
  const surroundings = { now: Date.now(), language: 'en-GB' };
  const data: Record<string, unknown> = {};

  for (const request of buildRequests(recipe, surroundings)) {
    if ('missing' in request) {
      throw new Error(`${request.name} is missing ${request.missing.join(', ')}`);
    }

    data[request.name] = await loadData(request.url, { fetch: send });
  }

  const { view } = evaluateRecipe(recipe, { ...surroundings, data });
  const words = wordsIn(view);
  const pictures = imageSitesOf(recipe).length;

  if (words.length < 2 && !pictures) {
    throw new Error('nothing to show');
  }

  return words.join(' · ');
}

let failed = false;

for (const file of readdirSync(FOLDER)) {
  const name = file.replace('.json', '');

  try {
    console.log(`ok    ${name}: ${await check(file)}`);
  } catch (error) {
    failed = true;
    console.log(`FAIL  ${name}: ${error instanceof Error ? error.message : error}`);
  }
}

process.exit(failed ? 1 : 0);
