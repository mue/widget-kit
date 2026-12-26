import { BLOCKS } from '#kit/recipe/blocks/index';
import { SOURCE_FIELDS } from '#kit/recipe/check/data';
import { COMMON_OPTION_FIELDS } from '#kit/recipe/check/options';
import { SAVED_FIELDS } from '#kit/recipe/check/saved';
import { COMMON_FIELDS } from '#kit/recipe/check/view';
import { RECIPE_LIMITS } from '#kit/recipe/limits';
import { OPTION_TYPES } from '#kit/recipe/options/index';
import { CARDS, RECIPE_VERSION } from '#kit/recipe/types';
import { schemaOfFields, type Schema } from './fields';

export const JSON_SCHEMA = 'http://json-schema.org/draft-07/schema#';

const NAME = '^[a-zA-Z][a-zA-Z0-9_]{0,29}$';

const blockSchema = ({ name, summary, example, main, fields }: (typeof BLOCKS)[number]): Schema => {
  return {
    title: name,
    description: `${summary} For example: ${example}`,
    ...schemaOfFields({ [name]: main, ...fields, ...COMMON_FIELDS }),
    additionalProperties: false,
  };
};

const optionSchema = ({ name, summary, fields }: (typeof OPTION_TYPES)[number]): Schema => {
  const shape = schemaOfFields({ ...COMMON_OPTION_FIELDS, ...fields });

  return {
    title: name,
    description: summary,
    ...shape,
    properties: {
      ...(shape.properties as Schema),
      key: { type: 'string', pattern: NAME, description: COMMON_OPTION_FIELDS.key!.summary },
      type: { const: name },
    },
    additionalProperties: false,
  };
};

const RECIPE_DEFINITIONS: Schema = {
  view: {
    anyOf: [
      { $ref: '#/$defs/block' },
      { type: 'array', minItems: 1, items: { $ref: '#/$defs/view' } },
    ],
  },
  block: { anyOf: BLOCKS.map(blockSchema) },
  option: { anyOf: OPTION_TYPES.map(optionSchema) },
};

const RECIPE: Schema = {
  type: 'object',
  required: ['v', 'view'],
  additionalProperties: false,
  properties: {
    v: { const: RECIPE_VERSION, description: 'The version of the format.' },
    options: {
      type: 'array',
      maxItems: RECIPE_LIMITS.options,
      items: { $ref: '#/$defs/option' },
      description: 'What people can change.',
    },
    data: {
      type: 'object',
      maxProperties: RECIPE_LIMITS.sources,
      propertyNames: { pattern: NAME },
      additionalProperties: { ...schemaOfFields(SOURCE_FIELDS), additionalProperties: false },
      description: 'The addresses the widget reads, each with a name.',
    },
    images: {
      type: 'array',
      maxItems: RECIPE_LIMITS.imageSites,
      items: { type: 'string' },
      description: 'The sites pictures come from when their address is in the data.',
    },
    saved: {
      type: 'object',
      maxProperties: RECIPE_LIMITS.saved,
      propertyNames: { pattern: NAME },
      additionalProperties: { ...schemaOfFields(SAVED_FIELDS), additionalProperties: false },
      description: 'What the widget remembers. It stays on the person’s own devices.',
    },
    view: { $ref: '#/$defs/view', description: 'What the widget shows.' },
    card: { enum: CARDS, default: 'glass', description: 'Glass, or plain words on the photo.' },
  },
};

export const recipeParts = { schema: RECIPE, definitions: RECIPE_DEFINITIONS };

export const recipeSchema = (): Schema => {
  return {
    $schema: JSON_SCHEMA,
    title: 'Mue recipe',
    ...RECIPE,
    properties: { $schema: { type: 'string' }, ...(RECIPE.properties as Schema) },
    $defs: RECIPE_DEFINITIONS,
  };
};
