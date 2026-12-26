import { isObject, own } from '#kit/shared/values';
import { resolveAddress } from '#kit/recipe/addresses/address';
import { blockIn, type Drawn } from '#kit/recipe/blocks/index';
import type { Block, Tools } from '#kit/recipe/blocks/define';
import type { Context } from '#kit/recipe/template/context';
import { isTruthy, toNumber } from '#kit/recipe/template/convert';
import { publicHostOf } from '#kit/recipe/addresses/hosts';
import { RECIPE_LIMITS } from '#kit/recipe/limits';
import { parseSafely, resolveText, resolveValue } from '#kit/recipe/template/resolve';
import type { SavedValue } from '#kit/recipe/saved';
import { usesSaved } from '#kit/recipe/template/template';
import type { SavedField } from '#kit/recipe/types';

type Surface = {
  sites: string[];
  saved: Record<string, SavedField>;
  spendBlock: () => boolean;
};

const templateIn = (block: Block, name: string) => {
  const value = own(block, name);

  return typeof value === 'string' ? value : typeof value === 'number' ? String(value) : '';
};

function isShown(block: Block, context: Context) {
  const [when, unless] = ['when', 'unless'].map((name) => templateIn(block, name));

  return (
    (!when || isTruthy(resolveValue(when, context))) &&
    (!unless || !isTruthy(resolveValue(unless, context)))
  );
}

const withoutSaved = (context: Context): Context => ({
  ...context,
  saved: {},
  item: context.itemIsSaved ? undefined : context.item,
});

function createTools(
  block: Block,
  context: Context,
  surface: Surface,
  depth: number,
): Tools<Drawn> {
  const read = (name: string) => templateIn(block, name);

  const address = (name: string) => resolveAddress(read(name), withoutSaved(context));

  const drawInside = (name: string, inside: Context) => {
    return drawBlock(own(block, name), inside, surface, depth + 1);
  };

  return {
    context,
    address,
    text: (name) => resolveText(read(name), context),
    value: (name) => resolveValue(read(name), context),
    flag: (name) => own(block, name) === true,
    number: (name, fallback) => toNumber(resolveValue(read(name), context)) ?? fallback,
    choice: (name, values, fallback) => {
      const chosen = resolveText(read(name), context);

      return values.find((value) => value === chosen) ?? fallback;
    },
    image: (name) => {
      const found = address(name);

      return found && surface.sites.includes(publicHostOf(found)!) ? found : undefined;
    },
    each: (name, item) => {
      const itemIsSaved = usesSaved(parseSafely(read('each')), context.itemIsSaved);

      return drawInside(name, { ...context, item, itemIsSaved });
    },
    saved: (name) => {
      const key = read(name);
      const field = own(surface.saved, key) as SavedField | undefined;

      return field && { key, type: field.type, value: own(context.saved, key) as SavedValue };
    },
    blocks: (name) => {
      const inside = own(block, name);

      return drawAll(Array.isArray(inside) ? inside : [inside], context, surface, depth + 1);
    },
  };
}

function drawAll(blocks: unknown[], context: Context, surface: Surface, depth: number): Drawn[] {
  return blocks
    .slice(0, RECIPE_LIMITS.blocks)
    .map((block) => drawBlock(block, context, surface, depth))
    .filter((block) => block !== null);
}

export function drawBlock(
  value: unknown,
  context: Context,
  surface: Surface,
  depth = 0,
): Drawn | null {
  if (depth > RECIPE_LIMITS.depth || !surface.spendBlock()) {
    return null;
  }

  if (Array.isArray(value)) {
    const blocks = drawAll(value, context, surface, depth + 1);

    return blocks.length ? { type: 'stack', blocks, gap: 'normal', align: 'start' } : null;
  }

  const definition = isObject(value) ? blockIn(value) : undefined;

  if (!isObject(value) || !definition || !isShown(value, context)) {
    return null;
  }

  return definition.draw(createTools(value, context, surface, depth)) as Drawn | null;
}
