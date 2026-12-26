import { entriesOf, isObject, type Values } from '#kit/shared/values';
import { cleanText } from './clean-value';
import type { Definitions } from './definitions';
import { SETUP_LIMITS } from './limits';
import { cleanLook } from './look';
import { readPinned } from './place';
import {
  SETUP_VERSION,
  type Drop,
  type Dropped,
  type PinnedPlace,
  type Setup,
  type SetupWidget,
} from './types';
import { readWidgets } from './widgets';

const ID = /^[\w-]{1,100}$/;

export function readName(value: unknown, drop: Drop) {
  const name = cleanText(value, SETUP_LIMITS.name)?.trim();

  if (name === undefined) {
    drop('name', 'wrong-value');
  }

  return name || undefined;
}

export function readPacks(value: unknown, drop: Drop) {
  if (!Array.isArray(value)) {
    drop('packs', 'wrong-value');
    return undefined;
  }

  if (value.length > SETUP_LIMITS.packs) {
    drop('packs', 'too-many');
  }

  const packs = value.slice(0, SETUP_LIMITS.packs).filter((id, index): id is string => {
    const valid = typeof id === 'string' && ID.test(id);

    if (!valid) {
      drop(`packs[${index}]`, 'wrong-value');
    }

    return valid;
  });

  return packs.length ? [...new Set(packs)] : undefined;
}

export function readControls(value: unknown, drop: Drop) {
  if (!isObject(value)) {
    drop('controls', 'wrong-value');
    return undefined;
  }

  const controls: Record<string, PinnedPlace> = {};

  for (const [id, place] of entriesOf(value).slice(0, SETUP_LIMITS.controls)) {
    const pinned = ID.test(id) ? readPinned(place) : undefined;

    if (pinned) {
      controls[id] = pinned;
    } else {
      drop(`controls.${id}`, 'wrong-value');
    }
  }

  return Object.keys(controls).length ? controls : undefined;
}

type Fields = {
  [Key in Exclude<keyof Setup, 'v'>]-?: (
    value: unknown,
    drop: Drop,
    definitions?: Definitions,
  ) => Setup[Key];
};

const READERS: Fields = {
  name: readName,
  look: (value, drop) => cleanLook(value, drop),
  packs: readPacks,
  controls: readControls,
  widgets: (value, drop, definitions) => {
    const widgets = readWidgets(value, 'widgets', drop, definitions);

    return widgets.length ? widgets : undefined;
  },
};

function readVersion(value: Values, drop: Drop) {
  if (value.v === SETUP_VERSION) {
    return;
  }

  drop(
    'v',
    typeof value.v === 'number' && value.v > SETUP_VERSION ? 'newer-version' : 'wrong-value',
  );
}

const MAX_DROPPED = 200;

function collectDropped() {
  const dropped: Dropped[] = [];

  const drop: Drop = (path, reason) => {
    if (dropped.length < MAX_DROPPED) {
      dropped.push({ path: path.slice(0, 200).toWellFormed(), reason });
    }
  };

  return { dropped, drop };
}

export type ReadSetup = { setup: Setup; dropped: Dropped[] };

export function readSetup(value: unknown, definitions?: Definitions): ReadSetup {
  const { dropped, drop } = collectDropped();
  const setup: Setup = { v: SETUP_VERSION };

  if (!isObject(value)) {
    drop('', 'not-a-setup');
    return { setup, dropped };
  }

  readVersion(value, drop);

  for (const [key, entry] of Object.entries(value)) {
    if (key === 'v' || entry === undefined) {
      continue;
    }

    if (!Object.hasOwn(READERS, key)) {
      drop(key, 'unknown-field');
      continue;
    }

    const name = key as keyof Fields;
    const read = READERS[name](entry, drop, definitions);

    if (read !== undefined) {
      Object.assign(setup, { [name]: read });
    }
  }

  return { setup, dropped };
}

export type ReadItems = { items: SetupWidget[]; dropped: Dropped[] };

export function readItems(value: unknown, definitions?: Definitions): ReadItems {
  const { dropped, drop } = collectDropped();

  return { items: readWidgets(value, 'items', drop, definitions), dropped };
}
