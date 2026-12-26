import { ITEM_ADDRESSES, ITEM_FIELDS, ITEM_LISTS, MOST_WORDS } from '#kit/item/fields';
import { SETUP_LIMITS } from '#kit/setup/limits';
import { ANCHORS, COLUMNS } from '#kit/setup/types';
import { schemaOfFields, type Schema } from './fields';
import { JSON_SCHEMA, recipeParts } from './recipe';

const OFFSET = { type: 'number', minimum: -SETUP_LIMITS.offset, maximum: SETUP_LIMITS.offset };
const SIZE = { type: 'number', exclusiveMinimum: 0, maximum: SETUP_LIMITS.size };

const MEMBER_FIELDS: Schema = {
  type: { type: 'string', pattern: '^[a-zA-Z][a-zA-Z0-9_-]{0,39}$', not: { const: 'group' } },
  width: SIZE,
  height: SIZE,
  settings: { type: 'object' },
};

const DEFINITIONS: Schema = {
  place: {
    description: 'A column, or a corner or edge with the distance from it.',
    anyOf: [
      { enum: COLUMNS },
      {
        type: 'array',
        minItems: 3,
        maxItems: 3,
        items: [{ enum: ANCHORS }, OFFSET, OFFSET],
      },
    ],
  },
  member: {
    type: 'object',
    required: ['type'],
    additionalProperties: false,
    properties: MEMBER_FIELDS,
  },
  widget: {
    type: 'object',
    required: ['type'],
    additionalProperties: false,
    properties: {
      ...MEMBER_FIELDS,
      type: { type: 'string', pattern: '^[a-zA-Z][a-zA-Z0-9_-]{0,39}$' },
      place: { $ref: '#/$defs/place' },
      items: { type: 'array', items: { $ref: '#/$defs/member' } },
    },
  },
};

const WORDS: Schema = {
  type: 'array',
  maxItems: MOST_WORDS,
  items: { type: 'string', maxLength: 40 },
};

const PICTURE: Schema = { type: 'string', pattern: '^https://' };

export function widgetItemSchema(): Schema {
  const about = schemaOfFields(ITEM_FIELDS);

  const extras = Object.fromEntries([
    ...ITEM_LISTS.map((name) => [name, WORDS]),
    ...ITEM_ADDRESSES.map((name) => [name, PICTURE]),
  ]) as Schema;

  return {
    $schema: JSON_SCHEMA,
    title: 'Mue marketplace widget',
    ...about,
    additionalProperties: false,
    properties: {
      $schema: { type: 'string' },
      ...(about.properties as Schema),
      ...extras,
      recipe: recipeParts.schema,
      items: {
        type: 'array',
        minItems: 1,
        maxItems: SETUP_LIMITS.widgets,
        items: { $ref: '#/$defs/widget' },
        description: 'Built-in widgets that are already set up.',
      },
    },
    oneOf: [{ required: ['recipe'] }, { required: ['items'] }],
    $defs: { ...recipeParts.definitions, ...DEFINITIONS },
  };
}
