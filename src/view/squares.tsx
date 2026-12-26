import type { CSSProperties } from 'react';

import type { DrawnSquares } from '#kit/recipe/blocks/charts/squares';
import { ACCENT, FAINT, join } from './styles';

const SIZE = 8;
const STEP = 10;
const CORNER = 2;
const EDGE = 1;
const LARGEST_STEP = 16;
const SOME_COLUMNS = 26;
const MORE_COLUMNS = 39;
const STRENGTH = [0.3, 0.52, 0.76, 1];

const lengthOf = (count: number) => count * STEP - (STEP - SIZE);

const squareAt = (place: number, rows: number) => {
  const x = Math.floor(place / rows) * STEP;
  const y = (place % rows) * STEP;
  const side = SIZE - CORNER * 2;
  const turn = (across: number, down: number) => {
    return `a${CORNER} ${CORNER} 0 0 1 ${across} ${down}`;
  };

  return [
    `M${x + CORNER} ${y}h${side}${turn(CORNER, CORNER)}`,
    `v${side}${turn(-CORNER, CORNER)}`,
    `h${-side}${turn(-CORNER, -CORNER)}`,
    `v${-side}${turn(CORNER, -CORNER)}z`,
  ].join('');
};

export function SquaresBlock({ shades, rows, skip, label, tone }: Omit<DrawnSquares, 'type'>) {
  const columns = Math.ceil((shades.length + skip) / rows);
  const height = lengthOf(rows) + EDGE * 2;

  const shapeWith = (most: number) => `${lengthOf(Math.min(columns, most))} / ${height}`;

  const style = {
    '--squares': shapeWith(columns),
    '--squares-more': shapeWith(MORE_COLUMNS),
    '--squares-some': shapeWith(SOME_COLUMNS),
    maxWidth: columns * LARGEST_STEP,
  } as CSSProperties;

  const pathOf = (isDrawn: (shade: number) => boolean) => {
    return shades
      .map((shade, index) => (isDrawn(shade) ? squareAt(index + skip, rows) : ''))
      .join('');
  };

  const filled = STRENGTH.map((strength, index) => {
    return { strength, path: pathOf((shade) => shade === index + 1) };
  }).filter(({ path }) => path);

  return (
    <div className="@container w-full min-w-12 leading-[0]">
      <svg
        role={label ? 'img' : undefined}
        aria-label={label || undefined}
        aria-hidden={label ? undefined : true}
        viewBox={`0 ${-EDGE} ${lengthOf(columns)} ${height}`}
        preserveAspectRatio="xMaxYMid slice"
        style={style}
        className="inline-block aspect-(--squares) h-auto w-full align-top @max-[420px]:aspect-(--squares-more) @max-[320px]:aspect-(--squares-some)"
      >
        <path d={pathOf(() => true)} className={FAINT} />

        {filled.map(({ strength, path }) => (
          <path
            key={strength}
            d={path}
            fillOpacity={strength}
            className={join(ACCENT[tone], 'fill-current')}
          />
        ))}
      </svg>
    </div>
  );
}
