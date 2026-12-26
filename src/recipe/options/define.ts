import type { Sharing } from '#kit/setup/definitions';
import type { Fields } from '#kit/recipe/fields';
import type { OptionValue, RecipeOption } from '#kit/recipe/types';

export type OptionType = {
  name: string;
  summary: string;
  example: string;
  sharing: Sharing;
  fields: Fields;
  fallback: OptionValue;
  read: (value: unknown, option: RecipeOption) => OptionValue | undefined;
};
