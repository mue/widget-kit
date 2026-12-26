import { isSafeStyle, isScriptAddress } from '#kit/shared/safe-text';
import { getPath, isObject, sameValue, setPath, type Values } from '#kit/shared/values';
import { cleanLike } from './clean-value';
import { isImplied, leavesOf, sharingOf, type WidgetDefinition } from './definitions';
import type { DropReason } from './types';

type Checked = { value: unknown } | { reason: DropReason };

const isUnsafe = (value: unknown, definition: WidgetDefinition, path: string) => {
  return (
    typeof value === 'string' &&
    (isScriptAddress(value) || (sharingOf(definition, path) === 'look' && !isSafeStyle(value)))
  );
};

export function checkSetting(definition: WidgetDefinition, path: string, value: unknown): Checked {
  const { defaults, choices = {}, lists = {} } = definition;
  const fallback = getPath(defaults, path);

  if (fallback === undefined) {
    return { reason: 'unknown-setting' };
  }

  if (sharingOf(definition, path) === 'private') {
    return { reason: 'private' };
  }

  if (isUnsafe(value, definition, path)) {
    return { reason: 'unsafe' };
  }

  const allowed = Object.hasOwn(choices, path) ? choices[path] : undefined;

  if (allowed && !allowed.includes(value as string)) {
    return { reason: 'wrong-value' };
  }

  const example = Object.hasOwn(lists, path) ? [lists[path]] : fallback;
  const clean = cleanLike(value, example);

  return clean === undefined ? { reason: 'wrong-value' } : { value: clean };
}

const settingPaths = ({ defaults }: WidgetDefinition) => {
  return leavesOf(defaults)
    .map(({ path }) => path)
    .filter((path) => !isImplied(path));
};

export type SettingFilter = (path: string, value: unknown) => boolean;

export function pickSettings(
  settings: Values,
  definition: WidgetDefinition,
  allows: SettingFilter,
): Values {
  const picked: Values = {};

  for (const path of settingPaths(definition)) {
    const checked = checkSetting(definition, path, getPath(settings, path));

    if (
      'value' in checked &&
      !sameValue(checked.value, getPath(definition.defaults, path)) &&
      allows(path, checked.value)
    ) {
      setPath(picked, path, checked.value);
    }
  }

  return picked;
}

const readable = (settings: Values, definition: WidgetDefinition) => {
  const paths = new Set(settingPaths(definition));

  const visit = (value: Values, prefix: string): { path: string; value: unknown }[] => {
    return Object.entries(value).flatMap(([key, entry]) => {
      const path = `${prefix}${key}`;
      const isParent = !paths.has(path) && isObject(getPath(definition.defaults, path));

      return isParent && isObject(entry) ? visit(entry, `${path}.`) : [{ path, value: entry }];
    });
  };

  return visit(settings, '');
};

export function readSettings(
  settings: Values,
  definition: WidgetDefinition,
  drop: (path: string, reason: DropReason) => void,
): Values {
  const read: Values = {};

  for (const { path, value } of readable(settings, definition)) {
    if (isImplied(path)) {
      continue;
    }

    const checked = checkSetting(definition, path, value);

    if ('value' in checked) {
      setPath(read, path, checked.value);
    } else {
      drop(path, checked.reason);
    }
  }

  return read;
}
