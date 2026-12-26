import type { DropReason } from './types';

const REASONS: Record<DropReason, string> = {
  'not-a-setup': 'This is not written the way it should be.',
  'newer-version': 'This was made for a newer version of Mue.',
  'unknown-field': 'Mue doesn’t know this part.',
  'unknown-widget': 'There is no widget of this type.',
  'unknown-setting': 'This widget doesn’t have this setting.',
  'wrong-value': 'This value doesn’t fit here.',
  private: 'This is personal, so it can’t be shared.',
  unsafe: 'This address or style is not allowed.',
  recipe:
    'Only a custom widget can have a recipe. Give the recipe its own item, and use its id here.',
  'too-many': 'There are too many of these.',
};

export const describeDrop = (reason: DropReason) => REASONS[reason];
