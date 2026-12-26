import type { Fields } from '#kit/recipe/fields';
import { ICON_NAMES } from '#kit/recipe/icons';

export const ITEM_TYPE = 'widget';

export const ITEM_FIELDS: Fields = {
  name: { kind: 'text', max: 60, required: true, summary: 'What the widget is called.' },
  description: {
    kind: 'text',
    max: 300,
    required: true,
    summary: 'One or two sentences about what it shows.',
  },
  type: { kind: 'choice', values: [ITEM_TYPE], required: true, summary: 'Always widget.' },
  author: { kind: 'text', max: 60, required: true, summary: 'Who made it.' },
  version: { kind: 'text', max: 20, summary: 'The version, such as 1.0.0.' },
  icon: { kind: 'choice', values: ICON_NAMES, summary: 'The icon shown in lists.' },
};

export const ITEM_LISTS = ['keywords', 'category_tags'];
export const ITEM_ADDRESSES = ['icon_url', 'screenshot_url'];
export const MOST_WORDS = 20;
