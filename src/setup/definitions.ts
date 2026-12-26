import { entriesOf, isObject, type Values } from '#kit/shared/values';
import type { PinnedPlace } from './types';

export type Sharing = 'look' | 'content' | 'private';

export type WidgetDefinition = {
  defaults: Values;
  sharing: Record<string, Sharing>;
  choices?: Record<string, readonly (string | number)[]>;
  lists?: Record<string, unknown>;
};

export type DefinitionSource = WidgetDefinition | ((settings: Values) => WidgetDefinition);

export type Definitions = {
  look: Values;
  controls?: Record<string, PinnedPlace>;
  widgets: Record<string, DefinitionSource>;
};

export type Leaf = { path: string; value: unknown };

const DEEPEST = 6;

export function leavesOf(values: Values, prefix = '', depth = 0): Leaf[] {
  return entriesOf(values).flatMap(([key, value]) => {
    const path = `${prefix}${key}`;

    return isObject(value) && Object.keys(value).length && depth < DEEPEST
      ? leavesOf(value, `${path}.`, depth + 1)
      : [{ path, value }];
  });
}

export const definitionOf = (definitions: Definitions, type: string, settings: Values) => {
  const source = Object.hasOwn(definitions.widgets, type) ? definitions.widgets[type] : undefined;

  return typeof source === 'function' ? source(settings) : source;
};

export const isImplied = (path: string) => path === 'enabled';

export function findSharing({ sharing }: WidgetDefinition, path: string): Sharing | undefined {
  const keys = path.split('.');

  for (let length = keys.length; length > 0; length -= 1) {
    const parent = keys.slice(0, length).join('.');

    if (Object.hasOwn(sharing, parent)) {
      return sharing[parent];
    }
  }

  return undefined;
}

export const sharingOf = (definition: WidgetDefinition, path: string): Sharing => {
  return findSharing(definition, path) ?? 'private';
};

function checkSetting(definition: WidgetDefinition, { path, value }: Leaf) {
  const sharing = findSharing(definition, path);

  if (!sharing) {
    return [`${path} needs a sharing class: look, content or private`];
  }

  if (sharing === 'private') {
    return [];
  }

  if (value === null || value === undefined) {
    return [`${path} has no default value to check against, so it must be private`];
  }

  const described = Object.hasOwn(definition.lists ?? {}, path);

  return Array.isArray(value) && !value.length && !described
    ? [`${path} needs an example entry in lists, so its entries can be checked`]
    : [];
}

function checkWidget(definition: WidgetDefinition) {
  const leaves = leavesOf(definition.defaults);

  const isKnown = (path: string) => {
    return leaves.some((leaf) => leaf.path === path || leaf.path.startsWith(`${path}.`));
  };

  const unknown = [definition.sharing, definition.choices ?? {}, definition.lists ?? {}]
    .flatMap((group) => Object.keys(group))
    .filter((path) => !isKnown(path))
    .map((path) => `${path} is not a setting`);

  const unclassified = leaves
    .filter(({ path }) => !isImplied(path))
    .flatMap((leaf) => checkSetting(definition, leaf));

  return [...unknown, ...unclassified];
}

export function checkDefinitions({ widgets }: Definitions) {
  return Object.entries(widgets).flatMap(([type, source]) => {
    const definition = typeof source === 'function' ? source({}) : source;

    return checkWidget(definition).map((message) => `${type}: ${message}`);
  });
}
