import { isObject } from '#kit/shared/values';
import type { Fields } from '#kit/recipe/fields';
import { RECIPE_LIMITS } from '#kit/recipe/limits';
import { findOptionType, OPTION_TYPES } from '#kit/recipe/options/index';
import { choiceValue } from '#kit/recipe/options/choice';
import type { RecipeOption } from '#kit/recipe/types';
import { checkFields } from './field';
import type { Scope } from './scope';
import { didYouMean, listOf, quote } from './suggest';

const KEY = /^[a-z][a-z\d_]{0,29}$/i;
const TYPE_NAMES = OPTION_TYPES.map(({ name }) => name);

export const isKey = (value: unknown): value is string => {
  return typeof value === 'string' && KEY.test(value);
};

export const COMMON_OPTION_FIELDS: Fields = {
  key: { kind: 'text', max: 30, required: true, summary: 'The name you use in {options.name}.' },
  type: { kind: 'text', max: 30, required: true, summary: 'What kind of option it is.' },
  label: { kind: 'text', max: 60, required: true, summary: 'What people see next to it.' },
  hint: { kind: 'text', max: 200, summary: 'A sentence that explains it.' },
};

export const KEY_RULE = 'letters, numbers and _, starting with a letter';

function checkDefault(option: RecipeOption, path: string, { report }: Scope) {
  const { type, choices } = option;

  if (type !== 'choice' || option.default === undefined || !Array.isArray(choices)) {
    return;
  }

  const values = choices
    .filter((choice) => typeof choice === 'string' || isObject(choice))
    .map(choiceValue);

  if (!values.includes(option.default as string)) {
    report.error(`${path}.default`, `The default must be one of the choices: ${listOf(values)}.`);
  }
}

function checkOption(value: unknown, path: string, scope: Scope, keys: string[]) {
  const { report } = scope;

  if (!isObject(value)) {
    report.error(
      path,
      'This should be an option, such as { "key": "name", "type": "text", "label": "Name" }.',
    );
    return;
  }

  const { key, type } = value;

  if (key !== undefined && !isKey(key)) {
    report.error(`${path}.key`, `A key is made of ${KEY_RULE}.`);
  } else if (keys.filter((other) => other === key).length > 1) {
    report.error(`${path}.key`, `Two options are called ${quote(String(key))}.`);
  }

  const definition = typeof type === 'string' ? findOptionType(type) : undefined;

  if (!definition) {
    if (typeof type === 'string') {
      report.warn(
        `${path}.type`,
        `There is no option type called ${quote(type)}. Use ${listOf(TYPE_NAMES)}.${didYouMean(type, TYPE_NAMES)}`,
      );
    } else {
      report.error(path, `An option needs a "type". Use ${listOf(TYPE_NAMES)}.`);
    }

    return;
  }

  checkFields(
    value,
    { ...COMMON_OPTION_FIELDS, ...definition.fields },
    path,
    scope,
    `A ${definition.name} option`,
  );

  checkDefault(value as RecipeOption, path, scope);
}

export function checkOptions(value: unknown, scope: Scope) {
  if (value === undefined) {
    return;
  }

  if (!Array.isArray(value) || value.length > RECIPE_LIMITS.options) {
    scope.report.error(
      'options',
      `This should be a list of up to ${RECIPE_LIMITS.options} options.`,
    );
    return;
  }

  value.forEach((option, index) => checkOption(option, `options[${index}]`, scope, scope.options));
}
