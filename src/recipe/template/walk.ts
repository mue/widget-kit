import { isObject, own } from '#kit/shared/values';
import { blockIn } from '#kit/recipe/blocks/index';
import type { BlockOrBlocks } from '#kit/recipe/blocks/define';
import { parseSafely } from './resolve';
import { expressionsIn, type Expression } from './template';
import type { Recipe } from '#kit/recipe/types';

type FoundBlock = { name: string; block: Record<string, unknown> };

export const COMMON_TEMPLATES = ['when', 'unless'];

export function blocksIn(value: BlockOrBlocks | unknown): FoundBlock[] {
  if (Array.isArray(value)) {
    return value.flatMap(blocksIn);
  }

  const definition = isObject(value) ? blockIn(value) : undefined;

  if (!isObject(value) || !definition) {
    return [];
  }

  const inside = definition.main.kind === 'block' ? blocksIn(own(value, definition.name)) : [];

  return [{ name: definition.name, block: value }, ...inside];
}

const templatesIn = ({ block }: FoundBlock) => {
  return Object.values(block).filter((value) => typeof value === 'string');
};

export function expressionsOf({ data = {}, view }: Recipe): Expression[] {
  const addresses = Object.values(data).map(({ url }) => url);

  return [...addresses, ...blocksIn(view).flatMap(templatesIn)].flatMap((template) => {
    return expressionsIn(parseSafely(template));
  });
}
