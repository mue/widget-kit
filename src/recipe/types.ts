import type { BlockOrBlocks } from './blocks/define';

export const RECIPE_VERSION = 1;

export const CARDS = ['glass', 'plain'] as const;

export type Card = (typeof CARDS)[number];

export type OptionPlace = { name: string; lat: number; lon: number };
export type OptionChoice = string | { value: string; label: string };
export type OptionValue = string | number | boolean | string[] | OptionPlace | null;

export type RecipeOption = {
  key: string;
  type: string;
  label: string;
  hint?: string;
  default?: OptionValue;
  choices?: OptionChoice[];
  placeholder?: string;
  min?: number;
  max?: number;
};

export type RecipeSource = { url: string; every?: number };

export type SavedField = { type: 'text' | 'number' | 'switch' | 'list'; reset?: 'day' };

export type Recipe = {
  v: number;
  options?: RecipeOption[];
  data?: Record<string, RecipeSource>;
  images?: string[];
  saved?: Record<string, SavedField>;
  view: BlockOrBlocks;
  card?: Card;
};

export type OptionValues = Record<string, OptionValue>;
