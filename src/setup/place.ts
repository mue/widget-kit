import { SETUP_LIMITS } from './limits';
import { ANCHORS, COLUMNS, type Anchor, type Column, type PinnedPlace, type Place } from './types';

const isOffset = (value: unknown): value is number => {
  return typeof value === 'number' && Math.abs(value) <= SETUP_LIMITS.offset;
};

export const isColumn = (value: unknown): value is Column => {
  return (COLUMNS as readonly unknown[]).includes(value);
};

export const isAnchor = (value: unknown): value is Anchor => {
  return (ANCHORS as readonly unknown[]).includes(value);
};

export function readPinned(value: unknown): PinnedPlace | undefined {
  if (!Array.isArray(value) || value.length !== 3) {
    return undefined;
  }

  const [anchor, x, y] = value as unknown[];

  return isAnchor(anchor) && isOffset(x) && isOffset(y)
    ? [anchor, Math.round(x), Math.round(y)]
    : undefined;
}

export const readPlace = (value: unknown): Place | undefined => {
  return isColumn(value) ? value : readPinned(value);
};

export const readSize = (value: unknown) => {
  return typeof value === 'number' && value > 0 && value <= SETUP_LIMITS.size
    ? Math.round(value)
    : undefined;
};
