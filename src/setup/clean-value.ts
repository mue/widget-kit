import { isScriptAddress } from '#kit/shared/safe-text';
import { entriesOf, isObject, own, type Values } from '#kit/shared/values';
import { SETUP_LIMITS } from './limits';

export function cleanText(value: unknown, max = SETUP_LIMITS.text) {
  return typeof value === 'string' && value.length <= max && !isScriptAddress(value)
    ? value.toWellFormed()
    : undefined;
}

export const cleanNumber = (value: unknown, max = Number.MAX_SAFE_INTEGER) => {
  return typeof value === 'number' && Math.abs(value) <= max ? value : undefined;
};

export function cleanJson(value: unknown, depth = 0): unknown {
  if (typeof value === 'string') {
    return cleanText(value);
  }

  if (typeof value === 'number') {
    return cleanNumber(value);
  }

  if (typeof value === 'boolean' || value === null) {
    return value;
  }

  if (depth >= SETUP_LIMITS.depth) {
    return undefined;
  }

  if (Array.isArray(value)) {
    return value
      .slice(0, SETUP_LIMITS.listEntries)
      .map((entry) => cleanJson(entry, depth + 1))
      .filter((entry) => entry !== undefined);
  }

  if (!isObject(value)) {
    return undefined;
  }

  return Object.fromEntries(
    entriesOf(value)
      .slice(0, SETUP_LIMITS.keys)
      .map(([key, entry]) => [key.toWellFormed(), cleanJson(entry, depth + 1)])
      .filter(([, entry]) => entry !== undefined),
  );
}

const cleanList = (value: unknown[], example: unknown) => {
  return value
    .slice(0, SETUP_LIMITS.listEntries)
    .map((entry) => cleanLike(entry, example))
    .filter((entry) => entry !== undefined);
};

function cleanFields(value: Values, example: Values) {
  const fields = entriesOf(example)
    .map(([key, like]) => [key, cleanLike(own(value, key), like)] as const)
    .filter(([, field]) => field !== undefined);

  return fields.length ? Object.fromEntries(fields) : undefined;
}

function cleanScalars(value: Values) {
  const scalars = entriesOf(value)
    .slice(0, SETUP_LIMITS.keys)
    .filter(([, entry]) => typeof entry !== 'object')
    .map(([key, entry]) => [key.toWellFormed(), cleanJson(entry)] as const)
    .filter(([, entry]) => entry !== undefined);

  return Object.fromEntries(scalars);
}

export function cleanLike(value: unknown, example: unknown): unknown {
  if (typeof example === 'string') {
    return cleanText(value);
  }

  if (typeof example === 'number') {
    return cleanNumber(value);
  }

  if (typeof example === 'boolean') {
    return typeof value === 'boolean' ? value : undefined;
  }

  if (Array.isArray(example)) {
    return Array.isArray(value) && example.length ? cleanList(value, example[0]) : undefined;
  }

  if (!isObject(example) || !isObject(value)) {
    return undefined;
  }

  return Object.keys(example).length ? cleanFields(value, example) : cleanScalars(value);
}
