import { createReport, hasErrors, type Problem } from '#kit/shared/problems';
import { isObject, isSafeKey, type Values } from '#kit/shared/values';
import { checkData, checkImages } from './data';
import { checkOptions, isKey } from './options';
import type { Scope } from './scope';
import { didYouMean, listOf, quote } from './suggest';
import { checkSaved, savedTypes } from './saved';
import { checkView } from './view';
import { RECIPE_LIMITS } from '#kit/recipe/limits';
import { CARDS, RECIPE_VERSION, type Recipe } from '#kit/recipe/types';
import { blocksIn } from '#kit/recipe/template/walk';

export type CheckedRecipe = { recipe: Recipe | null; problems: Problem[] };

const PARTS = ['$schema', 'v', 'options', 'data', 'images', 'saved', 'view', 'card'];

const optionKeys = (value: unknown) => {
  return Array.isArray(value)
    ? value.map((option: unknown) => (isObject(option) ? option.key : null)).filter(isKey)
    : [];
};

const dataNames = (value: unknown) => {
  return isObject(value) ? Object.keys(value).filter((name) => isKey(name) && isSafeKey(name)) : [];
};

function checkParts(value: Values, { report }: Scope) {
  if (value.v !== RECIPE_VERSION) {
    report.error(
      'v',
      typeof value.v === 'number' && value.v > RECIPE_VERSION
        ? 'This widget was made for a newer version of Mue.'
        : `Add "v": ${RECIPE_VERSION}. It is the version of the format.`,
    );
  }

  if (value.card !== undefined && !(CARDS as readonly unknown[]).includes(value.card)) {
    report.error('card', `The card is ${listOf(CARDS)}.`);
  }

  if (value.view === undefined) {
    report.error('view', 'A widget needs a view, which is what it shows.');
  }

  Object.keys(value)
    .filter((name) => !PARTS.includes(name))
    .forEach((name) => {
      report.warn(
        name,
        `A widget doesn’t use ${quote(name)}, so it is ignored.${didYouMean(name, PARTS)}`,
      );
    });
}

const hasPictures = ({ images, view }: Values) => {
  return (
    (Array.isArray(images) && images.length > 0) ||
    blocksIn(view).some(({ name }) => name === 'image')
  );
};

function checkUnused({ options, sources, saved, used, report }: Scope) {
  options
    .filter((key) => !used.has(`options.${key}`))
    .forEach((key) => report.warn('options', `Nothing uses the option ${quote(key)}.`));

  sources
    .filter((name) => !used.has(`data.${name}`))
    .forEach((name) => report.warn(`data.${name}`, 'Nothing uses this data.'));

  Object.keys(saved)
    .filter((name) => !used.has(`saved.${name}`))
    .forEach((name) => report.warn(`saved.${name}`, 'Nothing uses this.'));
}

function sizeOf(value: unknown) {
  try {
    return new TextEncoder().encode(JSON.stringify(value)).length;
  } catch {
    return Infinity;
  }
}

export function checkRecipe(value: unknown): CheckedRecipe {
  const { problems, report } = createReport();

  if (!isObject(value)) {
    report.error('', 'A widget is written between { and }.');
    return { recipe: null, problems };
  }

  if (sizeOf(value) > RECIPE_LIMITS.size) {
    report.error('', `This widget is too big. The most is ${RECIPE_LIMITS.size / 1024} KB.`);
    return { recipe: null, problems };
  }

  const scope: Scope = {
    report,
    options: optionKeys(value.options),
    sources: dataNames(value.data),
    sites: Array.isArray(value.images) ? value.images : [],
    used: new Set(),
    insideList: false,
    saved: savedTypes(value.saved),
    blocks: { left: RECIPE_LIMITS.blocks },
  };

  checkParts(value, scope);
  checkOptions(value.options, scope);
  checkData(value.data, scope);
  checkImages(value.images, scope);
  checkSaved(value.saved, scope, hasPictures(value));

  if (value.view !== undefined) {
    checkView(value.view, 'view', scope);
  }

  checkUnused(scope);

  return { recipe: hasErrors(problems) ? null : (value as Recipe), problems };
}
