import { own, sameValue, type Values } from '#kit/shared/values';
import { definitionOf, sharingOf, type Definitions } from './definitions';
import { cleanLook } from './look';
import { readPlace, readSize } from './place';
import { readControls, readName, readPacks } from './read';
import { pickSettings } from './settings';
import {
  SETUP_VERSION,
  type GroupMember,
  type Setup,
  type SetupState,
  type SetupWidget,
  type StateWidget,
} from './types';

export type SetupInclude = {
  look?: boolean;
  packs?: boolean;
  places?: boolean;
  widgets?: string[];
  content?: string[];
};

export type SetupContent = {
  id: string;
  widget: string;
  type: string;
  path: string;
  value: unknown;
};

const IGNORE = () => {};

const contentId = (widget: StateWidget, path: string) => `${widget.id}:${path}`;

const withMembers = (widgets: StateWidget[]) => {
  return widgets.flatMap((widget) => [widget, ...(widget.items ?? [])]);
};

function chosen({ widgets }: SetupState, { widgets: ids }: SetupInclude) {
  if (!ids) {
    return widgets;
  }

  return widgets.flatMap((widget) => {
    return ids.includes(widget.id)
      ? [widget]
      : (widget.items ?? []).filter((item) => ids.includes(item.id));
  });
}

function contentOf(widget: StateWidget, definitions: Definitions): SetupContent[] {
  const definition = definitionOf(definitions, widget.type, widget.settings);

  if (!definition) {
    return [];
  }

  const found: SetupContent[] = [];

  pickSettings(widget.settings, definition, (path, value) => {
    if (sharingOf(definition, path) === 'content') {
      found.push({
        id: contentId(widget, path),
        widget: widget.id,
        type: widget.type,
        path,
        value,
      });
    }

    return false;
  });

  return found;
}

export function findContent(
  state: SetupState,
  definitions: Definitions,
  include: SetupInclude = {},
): SetupContent[] {
  return withMembers(chosen(state, include)).flatMap((widget) => contentOf(widget, definitions));
}

function createMember(
  widget: StateWidget,
  definitions: Definitions,
  include: SetupInclude,
): GroupMember | null {
  const definition = definitionOf(definitions, widget.type, widget.settings);

  if (!definition) {
    return null;
  }

  const settings: Values = pickSettings(widget.settings, definition, (path) => {
    return (
      sharingOf(definition, path) === 'look' ||
      Boolean(include.content?.includes(contentId(widget, path)))
    );
  });

  const width = readSize(widget.width);
  const height = readSize(widget.height);

  return {
    type: widget.type,
    ...(width && { width }),
    ...(height && { height }),
    ...(Object.keys(settings).length && { settings }),
  };
}

function createWidget(
  widget: StateWidget,
  definitions: Definitions,
  include: SetupInclude,
): SetupWidget | null {
  const member = createMember(widget, definitions, include);

  if (!member) {
    return null;
  }

  const place = include.places === false ? undefined : readPlace(widget.place);

  const items = widget.items
    ?.map((item) => createMember(item, definitions, include))
    .filter((item) => item !== null);

  return { ...member, ...(place && { place }), ...(items?.length && { items }) };
}

function movedControls({ controls = {} }: SetupState, definitions: Definitions) {
  const moved = Object.entries(controls).filter(([id, place]) => {
    return !sameValue(place, own(definitions.controls ?? {}, id));
  });

  return moved.length ? readControls(Object.fromEntries(moved), IGNORE) : undefined;
}

export function createSetup(
  state: SetupState,
  definitions: Definitions,
  include: SetupInclude = {},
): Setup {
  const { look = true, packs = true, places = true } = include;

  const widgets = chosen(state, include)
    .map((widget) => createWidget(widget, definitions, include))
    .filter((widget) => widget !== null);

  const parts = {
    name: state.name && readName(state.name, IGNORE),
    look: look ? cleanLook(state.look, IGNORE, definitions.look) : undefined,
    packs: packs && state.packs ? readPacks(state.packs, IGNORE) : undefined,
    controls: places ? movedControls(state, definitions) : undefined,
    widgets: widgets.length ? widgets : undefined,
  };

  return {
    v: SETUP_VERSION,
    ...Object.fromEntries(Object.entries(parts).filter(([, part]) => part)),
  };
}
