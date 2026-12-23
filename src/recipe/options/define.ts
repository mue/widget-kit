import type { Sharing } from '../../setup/definitions';
import type { Fields } from '../fields';
import type { OptionValue, RecipeOption } from '../types';

export type OptionType = {
  name: string;
  summary: string;
  example: string;
  sharing: Sharing;
  fields: Fields;
  fallback: OptionValue;
  read: (value: unknown, option: RecipeOption) => OptionValue | undefined;
};
