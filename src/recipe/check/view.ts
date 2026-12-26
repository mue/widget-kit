import { isObject, own } from '#kit/shared/values';
import { BLOCKS, blockIn } from '#kit/recipe/blocks/index';
import type { BlockDefinition } from '#kit/recipe/blocks/define';
import type { Fields } from '#kit/recipe/fields';
import { RECIPE_LIMITS } from '#kit/recipe/limits';
import { parseSafely } from '#kit/recipe/template/resolve';
import { usesSaved } from '#kit/recipe/template/template';
import { checkImageAddress } from './address';
import { checkFields } from './field';
import type { Scope } from './scope';
import { didYouMean, listOf, quote } from './suggest';

export const COMMON_FIELDS: Fields = {
  when: { kind: 'template', summary: 'Show the block only when this gives something.' },
  unless: { kind: 'template', summary: 'Show the block only when this gives nothing.' },
};

const BLOCK_NAMES = BLOCKS.map(({ name }) => name);

function explainBlock(value: Record<string, unknown>) {
  const keys = Object.keys(value).filter((key) => !Object.hasOwn(COMMON_FIELDS, key));
  const named = keys.filter((key) => BLOCK_NAMES.includes(key));

  if (named.length > 1) {
    return `A block can only be one thing, but this has ${listOf(named.map(quote))}. Split it into ${named.length} blocks.`;
  }

  const [first = ''] = keys;

  return `There is no block called ${quote(first)}, so this shows nothing.${didYouMean(first, BLOCK_NAMES) || ` The blocks are ${listOf(BLOCK_NAMES)}.`}`;
}

function checkInside(
  definition: BlockDefinition<unknown>,
  value: Record<string, unknown>,
  path: string,
  scope: Scope,
  depth: number,
) {
  const inside = own(value, definition.name);
  const insidePath = `${path}.${definition.name}`;

  if (definition.name === 'list') {
    const each = own(value, 'each');
    const parts = parseSafely(typeof each === 'string' ? each : '');
    const itemIsSaved = usesSaved(parts, scope.itemIsSaved);

    checkView(inside, insidePath, { ...scope, insideList: true, itemIsSaved }, depth + 1);
  } else {
    checkView(inside, insidePath, scope, depth + 1);
  }
}

export function checkView(value: unknown, path: string, scope: Scope, depth = 0) {
  if (depth > RECIPE_LIMITS.depth) {
    scope.report.error(
      path,
      `Blocks can only be ${RECIPE_LIMITS.depth} deep. Use fewer stacks and rows.`,
    );
    return;
  }

  if (Array.isArray(value)) {
    if (!value.length) {
      scope.report.error(path, 'This list of blocks is empty.');
    }

    value
      .slice(0, RECIPE_LIMITS.blocks + 1)
      .forEach((block, index) => checkView(block, `${path}[${index}]`, scope, depth + 1));

    return;
  }

  scope.blocks.left -= 1;

  if (scope.blocks.left < 0) {
    if (scope.blocks.left === -1) {
      scope.report.error(path, `A widget can have ${RECIPE_LIMITS.blocks} blocks at most.`);
    }

    return;
  }

  if (!isObject(value)) {
    scope.report.error(path, 'This should be a block, such as { "text": "Hello" }.');
    return;
  }

  const definition = blockIn(value);

  if (!definition) {
    scope.report.warn(path, explainBlock(value));
    return;
  }

  const { name, main, fields = {} } = definition;

  checkFields(value, { [name]: main, ...fields, ...COMMON_FIELDS }, path, scope, `A ${name}`);

  if (name === 'image' && typeof value.image === 'string') {
    checkImageAddress(parseSafely(value.image), `${path}.image`, scope);
  }

  if (main.kind === 'block') {
    checkInside(definition, value, path, scope, depth);
  }
}
