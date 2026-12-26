import type { Drawn } from '#kit/recipe/blocks/index';
import type { Gap } from '#kit/recipe/blocks/define';
import { ProgressBlock, SparkBlock } from './charts';
import { ButtonBlock, CheckBlock, InputBlock } from './controls';
import { WidgetIcon } from './icons';
import { ImageBlock, LinkBlock, type Parts } from './parts';
import { SquaresBlock } from './squares';
import { GAP, GAP_SIZE, join, LINE, ROW, STACK, TONE } from './styles';
import { BadgeBlock, LabelBlock, TextBlock, ValueBlock } from './words';

const ICON_SIZE = { small: 'size-4', normal: 'size-5', large: 'size-9' };
const FILLS = ['progress', 'spark', 'squares', 'divider', 'grid', 'list', 'input'];
const SHORT_WORDS = 14;
const NARROWEST_COLUMN = 60;

const isWide = (block: Drawn) => {
  return (
    FILLS.includes(block.type) ||
    (block.type === 'row' && block.align === 'spread') ||
    (block.type === 'image' && block.size === 'large')
  );
};

function sizeInRow(block: Drawn) {
  if (isWide(block)) {
    return 'min-w-0 flex-1';
  }

  const isShort = 'text' in block && block.text.length <= SHORT_WORDS;

  return isShort || block.type === 'icon' || block.type === 'image' || block.type === 'button'
    ? 'max-w-full shrink-0'
    : 'min-w-0 max-w-max shrink grow basis-[min-content]';
}

const cell = 'flex min-w-0 flex-col';

type Shared = { parts: Parts };

function Stack({ blocks, gap, align, parts }: Extract<Drawn, { type: 'stack' }> & Shared) {
  return (
    <div className={join(cell, GAP[gap], STACK[align])}>
      {blocks.map((block, index) =>
        align !== 'start' && isWide(block) ? (
          <div key={index} className="w-full min-w-0 self-stretch">
            <DrawnBlock block={block} parts={parts} />
          </div>
        ) : (
          <DrawnBlock key={index} block={block} parts={parts} />
        ),
      )}
    </div>
  );
}

function Row({ blocks, gap, align, parts }: Extract<Drawn, { type: 'row' }> & Shared) {
  return (
    <div className={join('flex min-w-0 flex-wrap items-center', GAP[gap], ROW[align])}>
      {blocks.map((block, index) => (
        <div key={index} className={join('flex flex-col', sizeInRow(block))}>
          <DrawnBlock block={block} parts={parts} />
        </div>
      ))}
    </div>
  );
}

const columnsOf = (columns: number, gap: Gap) => {
  const share = `(100% - ${(columns - 1) * GAP_SIZE[gap]}px) / ${columns} - 0.5px`;

  return `repeat(auto-fill, minmax(min(100%, max(${NARROWEST_COLUMN}px, ${share})), 1fr))`;
};

function Grid({ blocks, gap, columns, parts }: Extract<Drawn, { type: 'grid' }> & Shared) {
  return (
    <div
      className={join('grid min-w-0', GAP[gap])}
      style={{ gridTemplateColumns: columnsOf(columns, gap) }}
    >
      {blocks.map((block, index) => (
        <div key={index} className={cell}>
          <DrawnBlock block={block} parts={parts} />
        </div>
      ))}
    </div>
  );
}

function List({ items, gap, across, parts }: Extract<Drawn, { type: 'list' }> & Shared) {
  return (
    <ul
      role="list"
      className={join(
        'm-0 min-w-0 list-none p-0',
        across ? 'flex flex-wrap justify-between' : cell,
        GAP[gap],
      )}
    >
      {items.map((block, index) => (
        <li key={index} className={cell}>
          <DrawnBlock block={block} parts={parts} />
        </li>
      ))}
    </ul>
  );
}

export function DrawnBlock({ block, parts }: { block: Drawn } & Shared) {
  switch (block.type) {
    case 'text':
      return <TextBlock {...block} />;
    case 'value':
      return <ValueBlock {...block} />;
    case 'label':
      return <LabelBlock {...block} />;
    case 'badge':
      return <BadgeBlock {...block} />;
    case 'icon':
      return (
        <WidgetIcon
          name={block.name}
          className={join('block shrink-0', ICON_SIZE[block.size], TONE[block.tone])}
        />
      );
    case 'image':
      return <ImageBlock {...block} image={parts.image} />;
    case 'link':
      return <LinkBlock {...block} link={parts.link} />;
    case 'progress':
      return <ProgressBlock {...block} />;
    case 'spark':
      return <SparkBlock {...block} />;
    case 'squares':
      return <SquaresBlock {...block} />;
    case 'input':
      return <InputBlock key={block.save} {...block} onSave={parts.onSave} />;
    case 'check':
      return <CheckBlock {...block} onSave={parts.onSave} />;
    case 'button':
      return <ButtonBlock {...block} onSave={parts.onSave} />;
    case 'divider':
      return <hr className={join('m-0 h-px w-full border-0', LINE)} />;
    case 'stack':
      return <Stack {...block} parts={parts} />;
    case 'row':
      return <Row {...block} parts={parts} />;
    case 'grid':
      return <Grid {...block} parts={parts} />;
    case 'list':
      return <List {...block} parts={parts} />;
    default:
      return null;
  }
}
