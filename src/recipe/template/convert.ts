import { isObject, own } from '#kit/shared/values';
import type { Context } from './context';
import { RECIPE_LIMITS } from '#kit/recipe/limits';

export const isEmpty = (value: unknown) => {
  return value === undefined || value === null || value === '';
};

export const isTruthy = (value: unknown) => {
  return Array.isArray(value) ? value.length > 0 : Boolean(value);
};

export function toNumber(value: unknown): number | undefined {
  const number =
    typeof value === 'string' && value.trim() && value.length < 40 ? Number(value) : value;

  return typeof number === 'number' && Number.isFinite(number) ? number : undefined;
}

export function toText(value: unknown): string {
  if (typeof value === 'string') {
    return value.slice(0, RECIPE_LIMITS.text).toWellFormed();
  }

  return typeof value === 'boolean' || (typeof value === 'number' && Number.isFinite(value))
    ? String(value)
    : '';
}

const LONGEST_LIST = 1000;

export function toList(value: unknown, { spend }: Context): unknown[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const list = value.slice(0, LONGEST_LIST);

  return spend(list.length) ? list : [];
}

const INDEX = /^\d{1,6}$/;

export function getKey(value: unknown, key: string): unknown {
  if (Array.isArray(value)) {
    return INDEX.test(key) ? value[Number(key)] : undefined;
  }

  return isObject(value) ? own(value, key) : undefined;
}
