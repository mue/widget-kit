import { isObject, isSafeKey } from '#kit/shared/values';
import type { Fields } from '#kit/recipe/fields';
import { RECIPE_LIMITS } from '#kit/recipe/limits';
import { SAVED_TYPES } from '#kit/recipe/saved';
import { checkFields } from './field';
import { isKey, KEY_RULE } from './options';
import type { Scope } from './scope';
import { quote } from './suggest';

export const SAVED_FIELDS: Fields = {
  type: {
    kind: 'choice',
    values: SAVED_TYPES,
    required: true,
    summary: 'What it holds.',
  },
  reset: { kind: 'choice', values: ['day'], summary: 'Starts again each day.' },
};

export function savedTypes(value: unknown): Record<string, string> {
  if (!isObject(value)) {
    return {};
  }

  return Object.fromEntries(
    Object.entries(value)
      .filter(([key, field]) => isKey(key) && isSafeKey(key) && isObject(field))
      .map(([key, field]) => [key, String((field as { type?: unknown }).type)]),
  );
}

export function checkSaved(value: unknown, scope: Scope, hasPictures: boolean) {
  if (value === undefined) {
    return;
  }

  if (!isObject(value) || Object.keys(value).length > RECIPE_LIMITS.saved) {
    scope.report.error(
      'saved',
      `This should be up to ${RECIPE_LIMITS.saved} names, such as { "focus": { "type": "text" } }.`,
    );
    return;
  }

  if (hasPictures) {
    scope.report.error(
      'saved',
      'A widget that saves things can’t show pictures, because a picture could tell a site what people wrote.',
    );
  }

  for (const [name, field] of Object.entries(value)) {
    const path = `saved.${name.slice(0, 60)}`;

    if (!isKey(name)) {
      scope.report.error('saved', `The name ${quote(name)} should be made of ${KEY_RULE}.`);
    }

    if (isObject(field)) {
      checkFields(field, SAVED_FIELDS, path, scope, 'Something saved');
    } else {
      scope.report.error(path, 'This should be { "type": "text" }.');
    }
  }
}
