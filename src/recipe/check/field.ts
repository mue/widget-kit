import { isObject } from '#kit/shared/values';
import { readDate } from '#kit/recipe/dates/dates';
import type { Field, Fields } from '#kit/recipe/fields';
import { RECIPE_LIMITS } from '#kit/recipe/limits';
import { readPlaceOption } from '#kit/recipe/options/place';
import { expressionsIn } from '#kit/recipe/template/template';
import { checkFixedAddress, checkPrivateAddress } from './address';
import type { Scope } from './scope';
import { didYouMean, listOf, quote } from './suggest';
import { checkTemplate } from './template';

const describe = (value: unknown) => {
  return Array.isArray(value) ? 'a list' : value === null ? 'null' : `a ${typeof value}`;
};

function checkText(value: unknown, path: string, scope: Scope, max: number) {
  if (typeof value !== 'string') {
    scope.report.error(path, `This should be text in quotes, not ${describe(value)}.`);
    return false;
  }

  if (value.length > max) {
    scope.report.error(path, `This is too long. The most is ${max} characters.`);
    return false;
  }

  return true;
}

function checkChoiceField(
  value: unknown,
  path: string,
  scope: Scope,
  { values, dynamic }: { values: readonly string[]; dynamic?: boolean },
) {
  if (typeof value === 'string' && values.includes(value)) {
    return;
  }

  if (dynamic && typeof value === 'string' && value.includes('{')) {
    checkTemplate(value, path, scope);
    return;
  }

  const word = typeof value === 'string' ? value : describe(value);
  const known = values.length > 12 ? '' : ` Use ${listOf(values)}.`;

  scope.report.error(
    path,
    `${quote(word)} is not one of the choices.${known}${didYouMean(word, values)}`,
  );
}

function checkChoices(value: unknown, path: string, scope: Scope) {
  if (!Array.isArray(value) || !value.length || value.length > RECIPE_LIMITS.choices) {
    scope.report.error(path, `This should be a list of 1 to ${RECIPE_LIMITS.choices} choices.`);
    return;
  }

  value.forEach((choice: unknown, index) => {
    const isPair =
      isObject(choice) && typeof choice.value === 'string' && typeof choice.label === 'string';

    if (typeof choice !== 'string' && !isPair) {
      scope.report.error(
        `${path}[${index}]`,
        'Each choice is a word, or { "value": "GBP", "label": "Pounds" }.',
      );
    }
  });
}

function checkTexts(value: unknown, path: string, scope: Scope) {
  if (!Array.isArray(value) || value.length > RECIPE_LIMITS.optionItems) {
    scope.report.error(
      path,
      `This should be a list of up to ${RECIPE_LIMITS.optionItems} words, such as ["Read", "Walk"].`,
    );
    return;
  }

  value.forEach((text: unknown, index) => {
    checkText(text, `${path}[${index}]`, scope, RECIPE_LIMITS.optionText);
  });
}

function checkSavedField(value: unknown, path: string, scope: Scope, types: readonly string[]) {
  if (!checkText(value, path, scope, 30)) {
    return;
  }

  const key = value as string;
  const names = Object.keys(scope.saved).filter((name) => types.includes(scope.saved[name]!));

  scope.used.add(`saved.${key}`);

  if (!Object.hasOwn(scope.saved, key)) {
    scope.report.error(
      path,
      `${quote(key)} is not in this widget’s saved.${didYouMean(key, names) || ` Add "saved": { ${JSON.stringify(key)}: { "type": "${types[0]}" } }.`}`,
    );
  } else if (!names.includes(key)) {
    scope.report.error(
      path,
      `This needs a saved ${types.join(' or ')}, but ${quote(key)} is not one.`,
    );
  }
}

function checkNumberField(
  value: unknown,
  path: string,
  scope: Scope,
  { min, max, dynamic }: { min: number; max: number; dynamic?: boolean },
) {
  if (dynamic && typeof value === 'string' && value.includes('{')) {
    checkTemplate(value, path, scope);
    return;
  }

  if (typeof value !== 'number' || value < min || value > max) {
    scope.report.error(path, `This should be a number from ${min} to ${max}, without quotes.`);
  }
}

function checkAddress(value: unknown, path: string, scope: Scope) {
  if (!checkText(value, path, scope, RECIPE_LIMITS.template)) {
    return;
  }

  const parts = checkTemplate(value as string, path, scope);

  if (parts && !checkPrivateAddress(parts, path, scope)) {
    return;
  }

  const isWhole = parts?.length === 1 && expressionsIn(parts).length === 1;

  if (parts && !isWhole) {
    checkFixedAddress(parts, path, scope);
  }
}

export function checkField(field: Field, value: unknown, path: string, scope: Scope) {
  switch (field.kind) {
    case 'text':
      checkText(value, path, scope, field.max);
      break;
    case 'template':
      if (checkText(value, path, scope, RECIPE_LIMITS.template)) {
        checkTemplate(value as string, path, scope);
      }

      break;
    case 'address':
      checkAddress(value, path, scope);
      break;
    case 'number':
      checkNumberField(value, path, scope, field);
      break;
    case 'flag':
      if (typeof value !== 'boolean') {
        scope.report.error(path, 'This should be true or false, without quotes.');
      }

      break;
    case 'choice':
      checkChoiceField(value, path, scope, field);
      break;
    case 'day':
      if (value !== '' && readDate(value)?.kind !== 'day') {
        scope.report.error(path, 'This should be a day such as "2027-01-31".');
      }

      break;
    case 'place':
      if (value !== null && !readPlaceOption(value)) {
        scope.report.error(
          path,
          'This should be a place such as { "name": "London", "lat": 51.51, "lon": -0.13 }.',
        );
      }

      break;
    case 'choices':
      checkChoices(value, path, scope);
      break;
    case 'texts':
      checkTexts(value, path, scope);
      break;
    case 'saved':
      checkSavedField(value, path, scope, field.types);
      break;
    case 'block':
      break;
  }
}

const inside = (path: string, name: string) => (path ? `${path}.${name}` : name);

export function checkFields(
  value: Record<string, unknown>,
  fields: Fields,
  path: string,
  scope: Scope,
  owner: string,
) {
  for (const [name, field] of Object.entries(fields)) {
    if (Object.hasOwn(value, name)) {
      checkField(field, value[name], inside(path, name), scope);
    } else if (field.required) {
      scope.report.error(path, `${owner} needs ${quote(name)}. ${field.summary}`);
    }
  }

  const known = Object.keys(fields);

  Object.keys(value)
    .filter((name) => !known.includes(name))
    .forEach((name) => {
      scope.report.warn(
        inside(path, name.slice(0, 60)),
        `${owner} doesn’t use ${quote(name)}, so it is ignored.${didYouMean(name, known)}`,
      );
    });
}
