import { isObject, own } from '#kit/shared/values';
import type { OptionPlace } from '#kit/recipe/types';
import type { OptionType } from './define';

const roughly = (degrees: number) => Math.round(degrees * 100) / 100;

const isWithin = (value: unknown, limit: number): value is number => {
  return typeof value === 'number' && Math.abs(value) <= limit;
};

export function readPlaceOption(value: unknown): OptionPlace | undefined {
  if (!isObject(value)) {
    return undefined;
  }

  const [name, lat, lon] = ['name', 'lat', 'lon'].map((key) => own(value, key));

  return typeof name === 'string' && isWithin(lat, 90) && isWithin(lon, 180)
    ? { name: name.toWellFormed().slice(0, 100), lat: roughly(lat), lon: roughly(lon) }
    : undefined;
}

export const place: OptionType = {
  name: 'place',
  summary:
    'A town or city people search for. Use .name, .lat and .lon. It is rounded to about a kilometre and never shared.',
  example:
    '{ "key": "place", "type": "place", "label": "Place", "default": { "name": "London", "lat": 51.51, "lon": -0.13 } }',
  sharing: 'private',
  fields: { default: { kind: 'place', summary: 'The place it starts with.' } },
  fallback: null,
  read: readPlaceOption,
};
