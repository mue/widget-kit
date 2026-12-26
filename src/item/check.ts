import { checkRecipe } from '#kit/recipe/check/recipe';
import { checkFields } from '#kit/recipe/check/field';
import type { Scope } from '#kit/recipe/check/scope';
import { publicHostOf } from '#kit/recipe/addresses/hosts';
import type { Definitions } from '#kit/setup/definitions';
import { readItems } from '#kit/setup/read';
import { describeDrop } from '#kit/setup/reasons';
import { createReport, hasErrors, type Problem, type Report } from '#kit/shared/problems';
import { isObject, type Values } from '#kit/shared/values';
import { ITEM_ADDRESSES, ITEM_FIELDS, ITEM_LISTS, MOST_WORDS } from './fields';
import type { WidgetItem } from './types';

const CONTENT = ['recipe', 'items'];

function checkWords(value: unknown, path: string, { error }: Report) {
  const isList =
    Array.isArray(value) &&
    value.length <= MOST_WORDS &&
    value.every((word) => typeof word === 'string' && word.length <= 40);

  if (value !== undefined && !isList) {
    error(path, `This should be a list of up to ${MOST_WORDS} words.`);
  }
}

function checkPicture(value: unknown, path: string, { error }: Report) {
  if (value !== undefined && !(typeof value === 'string' && publicHostOf(value))) {
    error(path, 'This should be the address of a picture, starting with https.');
  }
}

function checkAbout(value: Values, report: Report) {
  const extras = ['$schema', ...CONTENT, ...ITEM_LISTS, ...ITEM_ADDRESSES];

  const scope: Scope = {
    report,
    options: [],
    sources: [],
    sites: [],
    used: new Set(),
    insideList: false,
    saved: {},
    blocks: { left: 0 },
  };

  const about = Object.fromEntries(Object.entries(value).filter(([key]) => !extras.includes(key)));

  checkFields(about, ITEM_FIELDS, '', scope, 'A widget');
  ITEM_LISTS.forEach((name) => checkWords(value[name], name, report));
  ITEM_ADDRESSES.forEach((name) => checkPicture(value[name], name, report));
}

function checkItems(value: unknown, report: Report, definitions?: Definitions) {
  const { items, dropped } = readItems(value, definitions);

  dropped.forEach(({ path, reason }) => report.error(path, describeDrop(reason)));

  if (!items.length && !dropped.length) {
    report.error('items', 'This list is empty. Add at least one widget.');
  }
}

export type CheckedItem = { item: WidgetItem | null; problems: Problem[] };

export function checkWidgetItem(value: unknown, definitions?: Definitions): CheckedItem {
  const { problems, report } = createReport();

  if (!isObject(value)) {
    report.error('', 'A marketplace widget is written between { and }.');
    return { item: null, problems };
  }

  checkAbout(value, report);

  const content = CONTENT.filter((name) => value[name] !== undefined);

  if (content.length !== 1) {
    report.error('', 'A widget has either a recipe or items, and not both.');
  } else if (content[0] === 'items') {
    checkItems(value.items, report, definitions);
  } else {
    const checked = checkRecipe(value.recipe);

    problems.push(
      ...checked.problems.map((problem) => ({
        ...problem,
        path: ['recipe', problem.path].filter(Boolean).join('.'),
      })),
    );
  }

  return { item: hasErrors(problems) ? null : (value as WidgetItem), problems };
}
