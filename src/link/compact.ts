import type { GroupMember, Setup, SetupWidget } from '#kit/setup/types';

const compactMember = ({ type, width, height, settings }: GroupMember) => {
  return { type, width, height, settings };
};

const compactWidget = (widget: SetupWidget) => {
  const { type, ...rest } = compactMember(widget);

  return { type, place: widget.place, ...rest, items: widget.items?.map(compactMember) };
};

export const toCompact = ({ name, look, packs, controls, widgets }: Setup) => {
  return JSON.stringify({ name, look, packs, controls, widgets: widgets?.map(compactWidget) });
};

export const fromCompact = (text: string, version: number): unknown => {
  return { ...(JSON.parse(text) as object), v: version };
};
