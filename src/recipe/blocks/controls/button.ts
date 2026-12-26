import { toNumber } from '#kit/recipe/template/convert';
import { ICON_NAMES, type IconName } from '#kit/recipe/icons';
import type { SavedValue } from '#kit/recipe/saved';
import type { BlockDefinition, FoundSaved } from '#kit/recipe/blocks/define';

export type DrawnButton = {
  type: 'button';
  save: string;
  next: SavedValue;
  text: string;
  icon?: IconName;
};

type Change = { to: string; add: string; remove: string };

function changed({ type, value }: FoundSaved, { to, add, remove }: Change): SavedValue {
  if (type === 'number') {
    return add ? Number(value) + (toNumber(add) ?? 0) : (toNumber(to) ?? 0);
  }

  if (type === 'switch') {
    return to ? to === 'true' : value !== true;
  }

  if (type === 'text') {
    return to;
  }

  const list = value as string[];

  if (remove) {
    return list.filter((entry) => entry !== remove);
  }

  return add ? [...list, add] : [];
}

export const button: BlockDefinition<DrawnButton> = {
  name: 'button',
  summary:
    'Changes something in saved when it is pressed. Without to, add or remove, it clears it.',
  example: `{ "button": "Drink a glass", "save": "glasses", "add": 1 }`,
  main: { kind: 'template', required: true, summary: 'What the button says.' },
  fields: {
    save: {
      kind: 'saved',
      types: ['text', 'number', 'switch', 'list'],
      required: true,
      summary: 'What it changes.',
    },
    to: { kind: 'template', summary: 'The new value.' },
    add: {
      kind: 'number',
      min: -1_000_000,
      max: 1_000_000,
      dynamic: true,
      summary: 'A number to add, or something to put in a list.',
    },
    remove: { kind: 'template', summary: 'What to take out of a list.' },
    icon: {
      kind: 'choice',
      values: ICON_NAMES,
      dynamic: true,
      summary: 'Shows an icon instead of the words, which are still read out.',
    },
  },
  draw: ({ saved, text }) => {
    const found = saved('save');
    const words = text('button');
    const icon = ICON_NAMES.find((known) => known === text('icon'));

    return found && words
      ? {
          type: 'button',
          save: found.key,
          next: changed(found, { to: text('to'), add: text('add'), remove: text('remove') }),
          text: words,
          ...(icon && { icon }),
        }
      : null;
  },
};
