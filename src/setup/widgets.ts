import { isObject, own, type Values } from '#kit/shared/values';
import { cleanJson } from './clean-value';
import { definitionOf, type Definitions } from './definitions';
import { SETUP_LIMITS } from './limits';
import { readPlace, readSize } from './place';
import { readSettings } from './settings';
import type { Drop, GroupMember, SetupWidget } from './types';

const FIELDS = ['type', 'place', 'width', 'height', 'settings', 'items'];
const TYPE = /^[a-z][a-z0-9_-]{0,39}$/i;

type Reader = { definitions?: Definitions; drop: Drop; room: number };

function readOwnSettings(value: Values, type: string, path: string, reader: Reader) {
  const settings = own(value, 'settings');

  if (settings === undefined) {
    return undefined;
  }

  if (!isObject(settings)) {
    reader.drop(`${path}.settings`, 'wrong-value');
    return undefined;
  }

  const definition = reader.definitions && definitionOf(reader.definitions, type, settings);

  const read = definition
    ? readSettings(settings, definition, (name, reason) => {
        reader.drop(`${path}.settings.${name}`, reason);
      })
    : (cleanJson(settings) as Values);

  return Object.keys(read).length ? read : undefined;
}

function readSizes(value: Values, path: string, drop: Drop) {
  const sizes: { width?: number; height?: number } = {};

  for (const side of ['width', 'height'] as const) {
    const size = own(value, side);
    const read = readSize(size);

    if (read !== undefined) {
      sizes[side] = read;
    } else if (size !== undefined && size !== null) {
      drop(`${path}.${side}`, 'wrong-value');
    }
  }

  return sizes;
}

const carriesRecipe = (value: Values) => {
  const settings = own(value, 'settings');

  return isObject(settings) && isObject(own(settings, 'recipe'));
};

function readMember(value: unknown, path: string, reader: Reader): GroupMember | null {
  const { definitions, drop } = reader;
  const type = isObject(value) ? own(value, 'type') : undefined;

  if (!isObject(value) || typeof type !== 'string' || !TYPE.test(type)) {
    drop(path, 'wrong-value');
    return null;
  }

  if (definitions && !Object.hasOwn(definitions.widgets, type)) {
    drop(path, 'unknown-widget');
    return null;
  }

  if (carriesRecipe(value)) {
    drop(path, 'recipe');
    return null;
  }

  if (reader.room <= 0) {
    drop(path, 'too-many');
    return null;
  }

  reader.room -= 1;

  Object.keys(value)
    .filter((key) => !FIELDS.includes(key))
    .slice(0, SETUP_LIMITS.keys)
    .forEach((key) => drop(`${path}.${key}`, 'unknown-field'));

  const settings = readOwnSettings(value, type, path, reader);

  return { type, ...readSizes(value, path, drop), ...(settings && { settings }) };
}

function readMembers(value: unknown, path: string, reader: Reader) {
  if (value === undefined) {
    return undefined;
  }

  if (!Array.isArray(value)) {
    reader.drop(`${path}.items`, 'wrong-value');
    return undefined;
  }

  const members = readList(value, `${path}.items`, reader, (entry, memberPath) => {
    if (isObject(entry) && entry.type === 'group') {
      reader.drop(memberPath, 'wrong-value');
      return null;
    }

    return readMember(entry, memberPath, reader);
  });

  return members.length ? members : undefined;
}

function readList<T>(
  value: unknown[],
  path: string,
  { drop }: Reader,
  read: (entry: unknown, path: string) => T | null,
) {
  if (value.length > SETUP_LIMITS.widgets) {
    drop(path, 'too-many');
  }

  return value
    .slice(0, SETUP_LIMITS.widgets)
    .map((entry, index) => read(entry, `${path}[${index}]`))
    .filter((entry) => entry !== null);
}

function readWidget(value: unknown, path: string, reader: Reader): SetupWidget | null {
  const member = readMember(value, path, reader);

  if (!member || !isObject(value)) {
    return null;
  }

  const givenPlace = own(value, 'place');
  const place = readPlace(givenPlace);

  if (givenPlace !== undefined && !place) {
    reader.drop(`${path}.place`, 'wrong-value');
  }

  const items = readMembers(own(value, 'items'), path, reader);

  return { ...member, ...(place && { place }), ...(items && { items }) };
}

export function readWidgets(value: unknown, path: string, drop: Drop, definitions?: Definitions) {
  if (!Array.isArray(value)) {
    drop(path, 'wrong-value');
    return [];
  }

  const reader: Reader = { definitions, drop, room: SETUP_LIMITS.widgets };

  return readList(value, path, reader, (entry, entryPath) => readWidget(entry, entryPath, reader));
}
