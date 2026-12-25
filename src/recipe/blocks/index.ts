import type { BlockDefinition } from './define';
import { badge, type DrawnBadge } from './badge';
import { button, type DrawnButton } from './button';
import { check, type DrawnCheck } from './check';
import { divider, type DrawnDivider } from './divider';
import { grid, type DrawnGrid } from './grid';
import { icon, type DrawnIcon } from './icon';
import { image, type DrawnImage } from './image';
import { input, type DrawnInput } from './input';
import { label, type DrawnLabel } from './label';
import { link, type DrawnLink } from './link';
import { list, type DrawnList } from './list';
import { progress, type DrawnProgress } from './progress';
import { row, type DrawnRow } from './row';
import { spark, type DrawnSpark } from './spark';
import { squares, type DrawnSquares } from './squares';
import { stack, type DrawnStack } from './stack';
import { text, type DrawnText } from './text';
import { value, type DrawnValue } from './value';

export type Drawn =
  | DrawnText
  | DrawnValue
  | DrawnLabel
  | DrawnBadge
  | DrawnIcon
  | DrawnImage
  | DrawnLink
  | DrawnProgress
  | DrawnSpark
  | DrawnSquares
  | DrawnDivider
  | DrawnInput
  | DrawnCheck
  | DrawnButton
  | DrawnStack<Drawn>
  | DrawnRow<Drawn>
  | DrawnGrid<Drawn>
  | DrawnList<Drawn>;

export const BLOCKS: BlockDefinition<unknown>[] = [
  text,
  value,
  label,
  badge,
  icon,
  image,
  link,
  progress,
  spark,
  squares,
  divider,
  input,
  check,
  button,
  stack,
  row,
  grid,
  list,
];

const BY_NAME = new Map(BLOCKS.map((block) => [block.name, block]));

export const findBlock = (name: string) => BY_NAME.get(name);

export function blockIn(value: object) {
  const named = BLOCKS.filter(({ name }) => Object.hasOwn(value, name));

  return named.find(({ name, fields = {} }) => {
    return named.every((other) => other.name === name || Object.hasOwn(fields, other.name));
  });
}
