import { isObject, own, type Values } from '#kit/shared/values';
import { knownTimeZone, type Surroundings } from './template/context';
import { partsAt } from './dates/dates';
import { RECIPE_LIMITS } from './limits';
import type { Recipe, SavedField } from './types';

export const SAVED_TYPES = ['text', 'number', 'switch', 'list'] as const;

export type SavedValue = string | number | boolean | string[];
export type SavedEntry = { value: SavedValue; day?: string };
export type SavedEntries = Record<string, SavedEntry>;

const LARGEST = 1_000_000_000;

const cleanText = (value: unknown) => {
  return typeof value === 'string'
    ? value.toWellFormed().trim().slice(0, RECIPE_LIMITS.savedText)
    : undefined;
};

export const EMPTY = {
  text: '',
  number: 0,
  switch: false,
  list: [] as string[],
};

const READERS: Record<SavedField['type'], (value: unknown) => SavedValue | undefined> = {
  text: cleanText,
  number: (value) => {
    return typeof value === 'number' && Number.isFinite(value)
      ? Math.min(LARGEST, Math.max(-LARGEST, value))
      : undefined;
  },
  switch: (value) => (typeof value === 'boolean' ? value : undefined),
  list: (value) => {
    return Array.isArray(value)
      ? value.slice(-RECIPE_LIMITS.savedItems).flatMap((entry) => cleanText(entry) || [])
      : undefined;
  },
};

const dayOf = ({ now, timeZone }: Surroundings) => {
  const { year, month, day } = partsAt(Number(now), knownTimeZone(timeZone));

  return `${year}-${month}-${day}`;
};

const readField = (field: SavedField, value: unknown) => {
  return Object.hasOwn(READERS, field.type) ? READERS[field.type](value) : undefined;
};

export function readSaved(recipe: Recipe, entries: unknown, surroundings: Surroundings) {
  const stored: Values = isObject(entries) ? entries : {};

  return Object.fromEntries(
    Object.entries(recipe.saved ?? {}).map(([key, field]) => {
      const entry = own(stored, key);
      const isOld =
        field.reset === 'day' && isObject(entry) && own(entry, 'day') !== dayOf(surroundings);

      const value = isObject(entry) && !isOld ? readField(field, own(entry, 'value')) : undefined;

      return [key, value ?? EMPTY[field.type]];
    }),
  );
}

export function saveValue(
  recipe: Recipe,
  entries: unknown,
  key: string,
  value: unknown,
  surroundings: Surroundings,
): SavedEntries {
  const known = Object.entries(recipe.saved ?? {});
  const stored: Values = isObject(entries) ? entries : {};
  const field = known.find(([name]) => name === key)?.[1];
  const read = field && readField(field, value);

  const kept = known
    .filter(([name]) => isObject(own(stored, name)))
    .map(([name]) => [name, own(stored, name)] as const);

  return Object.fromEntries([
    ...kept,
    ...(field && read !== undefined
      ? [[key, { value: read, ...(field.reset === 'day' && { day: dayOf(surroundings) }) }]]
      : []),
  ]) as SavedEntries;
}
