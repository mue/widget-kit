import type { Context } from '#kit/recipe/template/context';
import { isEmpty, toText } from '#kit/recipe/template/convert';
import { publicHostOf } from './hosts';
import { RECIPE_LIMITS } from '#kit/recipe/limits';
import { parseSafely, resolveExpression } from '#kit/recipe/template/resolve';
import { isPath, type Part } from '#kit/recipe/template/template';

const FIXED_HOST = /^https:\/\/([^/?#]*)(?=[/?])/i;
const STEP_BACK = /^(\.|%2e){1,2}$/i;
const NOT_PLAIN = /[^!-~]|[\\#"<>^`]/;

export function fixedHostOf(parts: Part[]) {
  const [start] = parts;

  if (typeof start !== 'string') {
    return undefined;
  }

  const match = FIXED_HOST.exec(parts.length === 1 ? `${start}/` : start);

  return match && publicHostOf(`https://${match[1]}/`) === match[1] ? match[1] : undefined;
}

export const isPlainAddress = (parts: Part[]) => {
  return parts.every((part) => typeof part !== 'string' || !NOT_PLAIN.test(part));
};

function encodePath(text: string) {
  const steps = text.split('/');

  return steps.some((step) => !step || STEP_BACK.test(step))
    ? undefined
    : steps.map(encodeURIComponent).join('/');
}

export type BuiltAddress = { address: string } | { missing: string[] };

export function buildAddress(parts: Part[], context: Context): BuiltAddress {
  const missing: string[] = [];
  let address = '';

  for (const part of parts) {
    if (typeof part === 'string') {
      address += part;
      continue;
    }

    const text = toText(resolveExpression(part, context)).trim();
    const encoded = address.includes('?') ? encodeURIComponent(text) : encodePath(text);

    if (isEmpty(text) || encoded === undefined) {
      missing.push(isPath(part.source) ? part.source.path.join('.') : part.text);
    } else {
      address += encoded;
    }
  }

  return missing.length ? { missing } : { address };
}

const stepsBack = (address: string) => {
  return address
    .split('?')[0]!
    .split('/')
    .some((step) => STEP_BACK.test(step));
};

export function buildFixedAddress(parts: Part[], context: Context): BuiltAddress {
  const host = fixedHostOf(parts);

  if (!host || !isPlainAddress(parts)) {
    return { missing: [] };
  }

  const built = buildAddress(parts, context);

  if ('missing' in built) {
    return built;
  }

  const { address } = built;
  const isSafe =
    address.length <= RECIPE_LIMITS.address &&
    !stepsBack(address) &&
    publicHostOf(address) === host;

  return isSafe ? { address: new URL(address).href } : { missing: [] };
}

export function resolveAddress(template: string, context: Context): string | undefined {
  const parts = parseSafely(template);
  const [only] = parts;

  if (parts.length === 1 && typeof only === 'object') {
    const address = toText(resolveExpression(only, context)).trim();

    return publicHostOf(address) ? new URL(address).href : undefined;
  }

  const built = buildFixedAddress(parts, context);

  return 'address' in built ? built.address : undefined;
}
