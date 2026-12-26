import type { Context } from '#kit/recipe/template/context';
import type { Field, Fields } from '#kit/recipe/fields';
import type { SavedValue } from '#kit/recipe/saved';
import type { SavedField } from '#kit/recipe/types';

export const TONES = ['normal', 'muted', 'good', 'warning', 'bad'] as const;
export const ALIGNS = ['start', 'center', 'end'] as const;
export const GAPS = ['none', 'small', 'normal', 'large'] as const;

export type Tone = (typeof TONES)[number];
export type Align = (typeof ALIGNS)[number];
export type Gap = (typeof GAPS)[number];

export type Block = Record<string, unknown>;
export type BlockOrBlocks = Block | BlockOrBlocks[];

export type FoundSaved = { key: string; type: SavedField['type']; value: SavedValue };

export type Tools<Drawn> = {
  text: (name: string) => string;
  value: (name: string) => unknown;
  choice: <T extends string>(name: string, values: readonly T[], fallback: T) => T;
  number: (name: string, fallback: number) => number;
  flag: (name: string) => boolean;
  address: (name: string) => string | undefined;
  image: (name: string) => string | undefined;
  blocks: (name: string) => Drawn[];
  each: (name: string, item: unknown) => Drawn | null;
  saved: (name: string) => FoundSaved | undefined;
  context: Context;
};

export type BlockDefinition<Result, Drawn = unknown> = {
  name: string;
  summary: string;
  example: string;
  main: Field;
  fields?: Fields;
  draw: (tools: Tools<Drawn>) => Result | null;
};

export const toneField: Field = {
  kind: 'choice',
  values: TONES,
  dynamic: true,
  fallback: 'normal',
  summary: 'The colour of the words.',
};

export const gapField: Field = {
  kind: 'choice',
  values: GAPS,
  fallback: 'normal',
  summary: 'The space between the blocks.',
};
