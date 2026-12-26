import type { BlockDefinition } from './define';
import { badge, type DrawnBadge } from './words/badge';
import { button, type DrawnButton } from './controls/button';
import { check, type DrawnCheck } from './controls/check';
import { divider, type DrawnDivider } from './layout/divider';
import { grid, type DrawnGrid } from './layout/grid';
import { icon, type DrawnIcon } from './pictures/icon';
import { image, type DrawnImage } from './pictures/image';
import { input, type DrawnInput } from './controls/input';
import { label, type DrawnLabel } from './words/label';
import { link, type DrawnLink } from './words/link';
import { list, type DrawnList } from './layout/list';
import { progress, type DrawnProgress } from './charts/progress';
import { row, type DrawnRow } from './layout/row';
import { spark, type DrawnSpark } from './charts/spark';
import { squares, type DrawnSquares } from './charts/squares';
import { stack, type DrawnStack } from './layout/stack';
import { text, type DrawnText } from './words/text';
import { value, type DrawnValue } from './words/value';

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
