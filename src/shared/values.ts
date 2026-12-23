export type Values = { [key: string]: unknown };

const UNSAFE_KEYS = ['__proto__', 'constructor', 'prototype'];

export const isObject = (value: unknown): value is Values => {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
};

export const isSafeKey = (key: string) => !UNSAFE_KEYS.includes(key);

export const own = (value: Values, key: string): unknown => {
  return Object.hasOwn(value, key) ? value[key] : undefined;
};

export const entriesOf = (value: Values) => {
  return Object.entries(value).filter(([key]) => isSafeKey(key));
};

export function sameValue(a: unknown, b: unknown): boolean {
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((entry, index) => sameValue(entry, b[index]));
  }

  if (isObject(a) && isObject(b)) {
    const keys = Object.keys(a);

    return (
      keys.length === Object.keys(b).length &&
      keys.every((key) => Object.hasOwn(b, key) && sameValue(a[key], b[key]))
    );
  }

  return a === b;
}

export function getPath(value: Values, path: string): unknown {
  let current: unknown = value;

  for (const key of path.split('.')) {
    current = isObject(current) ? own(current, key) : undefined;
  }

  return current;
}

export function setPath(target: Values, path: string, value: unknown) {
  const keys = path.split('.');

  if (!keys.every(isSafeKey)) {
    return;
  }

  let current = target;

  for (const key of keys.slice(0, -1)) {
    const next = own(current, key);

    if (isObject(next)) {
      current = next;
    } else {
      const created: Values = {};

      current[key] = created;
      current = created;
    }
  }

  current[keys.at(-1)!] = value;
}
