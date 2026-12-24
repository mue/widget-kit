import { checkRecipe } from '../recipe/check';
import { checkFields } from '../recipe/check/field';
import type { Scope } from '../recipe/check/scope';
import { publicHostOf } from '../recipe/hosts';
import type { Definitions } from '../setup/definitions';
import { readItems } from '../setup/read';
import type { DropReason } from '../setup/types';
import { createReport, hasErrors, type Problem, type Report } from '../shared/problems';
import { isObject, type Values } from '../shared/values';
import { ITEM_ADDRESSES, ITEM_FIELDS, ITEM_LISTS, MOST_WORDS } from './fields';
import type { WidgetItem } from './types';

const REASONS: Record<DropReason, string> = {
  'not-a-setup': 'This is not a list of widgets.',
  'newer-version': 'This was made for a newer version of Mue.',
  'unknown-field': 'Widgets don’t have this.',
  'unknown-widget': 'There is no widget of this type.',
  'unknown-setting': 'This widget doesn’t have this setting.',
  'wrong-value': 'This value doesn’t fit here.',
  private: 'This is personal, so it can’t be in the marketplace.',
  unsafe: 'This address or style is not allowed.',
  recipe: 'A ready-made widget can’t carry a recipe. Give the recipe its own item.',
  'too-many': 'There are too many of these.',
};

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

  dropped.forEach(({ path, reason }) => report.error(path, REASONS[reason]));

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
