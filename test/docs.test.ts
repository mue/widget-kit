import { globSync, readFileSync } from 'node:fs';

import { checkWidgetItem } from '../src/item';
import { decodeSetup, encodeSetup } from '../src/link';
import { checkRecipe } from '../src/recipe';
import type { Setup } from '../src/setup';
import { referencePages } from '../scripts/reference';

const ROOT = new URL('../', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, ROOT), 'utf8');
const pages = globSync('docs/**/*.md', { cwd: ROOT })
  .map((page) => page.replaceAll('\\', '/'))
  .toSorted();

const plain = (text: string) => {
  return text.replaceAll(/-{3,}/g, '---').replaceAll(/\s+/g, ' ');
};

const jsonIn = (page: string) => {
  return [...read(page).matchAll(/```json\n([\s\S]*?)```/g)].map(([, text]) => {
    return JSON.parse(text!) as Record<string, unknown>;
  });
};

describe('the docs', () => {
  test.each(Object.entries(referencePages))(
    '%s is up to date. Run bun run build if not',
    (path, build) => {
      expect(plain(read(path))).toBe(plain(build()));
    },
  );

  test.each(pages)('%s has working examples, a title and a line in llms.txt', (page) => {
    for (const example of jsonIn(page)) {
      if ('recipe' in example) {
        expect(checkWidgetItem(example).problems).toEqual([]);
      } else if ('view' in example) {
        expect(checkRecipe(example).problems).toEqual([]);
      } else if ('widgets' in example) {
        const setup = example as Setup;

        expect(decodeSetup(encodeSetup(setup)).setup).toEqual(setup);
      }
    }

    expect(read(page)).toMatch(/^---\ntitle: .+\ndescription: .+\n---\n/);
    expect(read('llms.txt')).toContain(`(${page})`);
  });

  test.each([...pages, 'README.md'])('%s only links to pages that exist', (page) => {
    const links = [...read(page).matchAll(/\]\(([^)#\s]+\.md)/g)].map(([, link]) => link!);

    for (const link of links.filter((address) => !address.startsWith('http'))) {
      expect(() => readFileSync(new URL(link, new URL(page, ROOT)))).not.toThrow();
    }

    expect(read(page)).not.toContain('\u2014');
  });
});
