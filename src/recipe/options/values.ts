import type { WidgetDefinition } from '#kit/setup/definitions';
import { own, type Values } from '#kit/shared/values';
import { findOptionType } from './index';
import { choiceValue } from './choice';
import type { OptionValue, OptionValues, Recipe, RecipeOption } from '#kit/recipe/types';

function defaultOf(option: RecipeOption): OptionValue {
  const type = findOptionType(option.type);
  const first = option.choices?.[0];
  const fallback = first === undefined ? type?.fallback : choiceValue(first);

  return type?.read(option.default, option) ?? type?.read(fallback, option) ?? fallback ?? null;
}

export function readOptions({ options = [] }: Recipe, values: Values = {}): OptionValues {
  return Object.fromEntries(
    options.map((option) => {
      const read = findOptionType(option.type)?.read(own(values, option.key), option);

      return [option.key, read === undefined ? defaultOf(option) : read];
    }),
  );
}

const UNKNOWN_RECIPE: WidgetDefinition = {
  defaults: { recipe: '', options: {} },
  sharing: { recipe: 'look', options: 'content' },
};

export function recipeDefinition(recipe: Recipe | null | undefined): WidgetDefinition {
  if (!recipe) {
    return UNKNOWN_RECIPE;
  }

  const { options = [] } = recipe;
  const choices = options.filter((option) => option.type === 'choice' && option.choices);

  return {
    defaults: { recipe: '', options: readOptions(recipe) },
    sharing: {
      recipe: 'look',
      options: 'private',
      ...Object.fromEntries(
        options.map(({ key, type }) => [
          `options.${key}`,
          findOptionType(type)?.sharing ?? 'private',
        ]),
      ),
    },
    choices: Object.fromEntries(
      choices.map(({ key, choices: list = [] }) => [`options.${key}`, list.map(choiceValue)]),
    ),
  };
}
