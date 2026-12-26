import { entriesOf, isObject, own, type Values } from '#kit/shared/values';

export function withDefaults<T extends Values>(defaults: T, values: Values = {}): T {
  const merged = entriesOf(defaults).map(([key, fallback]) => {
    const value = own(values, key);

    if (isObject(fallback) && isObject(value)) {
      return [key, Object.keys(fallback).length ? withDefaults(fallback, value) : value];
    }

    return [key, structuredClone(value === undefined ? fallback : value)];
  });

  return Object.fromEntries(merged) as T;
}
