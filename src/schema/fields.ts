import type { Field, Fields } from '#kit/recipe/fields';
import { RECIPE_LIMITS } from '#kit/recipe/limits';

export type Schema = { [key: string]: unknown };

const PLACE: Schema = {
  type: ['object', 'null'],
  required: ['name', 'lat', 'lon'],
  properties: {
    name: { type: 'string' },
    lat: { type: 'number', minimum: -90, maximum: 90 },
    lon: { type: 'number', minimum: -180, maximum: 180 },
  },
};

const CHOICE: Schema = {
  anyOf: [
    { type: 'string' },
    {
      type: 'object',
      required: ['value', 'label'],
      properties: { value: { type: 'string' }, label: { type: 'string' } },
    },
  ],
};

const numberShape = ({ min, max }: { min: number; max: number }): Schema => {
  return { type: 'number', minimum: min, maximum: max };
};

function shapeOf(field: Field): Schema {
  switch (field.kind) {
    case 'text':
      return { type: 'string', maxLength: field.max };
    case 'template':
      return { type: 'string', maxLength: RECIPE_LIMITS.template };
    case 'address':
      return { type: 'string', maxLength: RECIPE_LIMITS.template, pattern: '^(https://|\\{)' };
    case 'number':
      return field.dynamic
        ? { anyOf: [numberShape(field), { type: 'string', pattern: '\\{' }] }
        : numberShape(field);
    case 'flag':
      return { type: 'boolean' };
    case 'choice':
      return field.dynamic
        ? { anyOf: [{ enum: field.values }, { type: 'string', pattern: '\\{' }] }
        : { enum: field.values };
    case 'day':
      return { type: 'string', pattern: '^(\\d{4}-\\d{2}-\\d{2})?$' };
    case 'place':
      return PLACE;
    case 'choices':
      return { type: 'array', minItems: 1, maxItems: RECIPE_LIMITS.choices, items: CHOICE };
    case 'texts':
      return {
        type: 'array',
        maxItems: RECIPE_LIMITS.optionItems,
        items: { type: 'string', maxLength: RECIPE_LIMITS.optionText },
      };
    case 'saved':
      return { type: 'string', maxLength: 30 };
    case 'block':
      return { $ref: '#/$defs/view' };
  }
}

export const schemaOf = (field: Field): Schema => {
  return {
    description: field.summary,
    ...(field.fallback !== undefined && { default: field.fallback }),
    ...shapeOf(field),
  };
};

export function schemaOfFields(fields: Fields): Schema {
  const entries = Object.entries(fields);

  return {
    type: 'object',
    required: entries.filter(([, field]) => field.required).map(([name]) => name),
    properties: Object.fromEntries(entries.map(([name, field]) => [name, schemaOf(field)])),
  };
}
