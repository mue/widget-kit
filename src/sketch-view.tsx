import type { CSSProperties } from 'react';

import type { Look, Setup } from './setup/types';
import { sketchSetup, type Screen, type SketchBox } from './sketch';

const RADIUS = { text: 8, card: 20, button: 22, field: 22 };

const radiusOf = ({ kind, width, height }: SketchBox, { surface = {} }: Look) => {
  if (kind === 'text') {
    return width === height ? height / 2 : Math.min(RADIUS.text, height / 2);
  }

  return Math.min(surface.radius ?? RADIUS[kind], height / 2);
};

const fade = (colour: string, percent: number) => {
  return `color-mix(in srgb, ${colour} ${percent}%, transparent)`;
};

/** The colours a look gives its widgets. What it leaves out stays as the page around it has it. */
function coloursOf({ theme, palette, surface = {}, widgetColour }: Look): CSSProperties {
  const { background, colour, opacity = 70, border, borderColour } = surface;
  const card =
    background === 'none'
      ? 'transparent'
      : colour || (theme === 'custom' ? palette?.background : '');

  return {
    ...(card && { '--card': background === 'glass' || !background ? fade(card, opacity) : card }),
    ...(borderColour && { '--border': borderColour }),
    ...((border === 0 || background === 'none') && { '--border': 'transparent' }),
    ...(widgetColour && { color: widgetColour }),
  } as CSSProperties;
}

const TICK = 26;
const TICK_MARGIN = 24;

/** The tick of a todo, which is where an accent shows on a page. */
function Tick({ box, colour }: { box: SketchBox; colour: string }) {
  return (
    <rect
      x={box.x + TICK_MARGIN}
      y={box.y + TICK_MARGIN}
      width={TICK}
      height={TICK}
      rx={7}
      fill={colour}
    />
  );
}

const STYLES: Record<SketchBox['kind'], CSSProperties> = {
  text: { fill: 'currentColor', fillOpacity: 0.8 },
  card: { fill: 'var(--card)', stroke: 'var(--border)' },
  button: { fill: 'var(--card)', stroke: 'var(--border)' },
  field: { fill: 'var(--card)', stroke: 'var(--border)' },
};

type SetupSketchProps = {
  setup: Setup;
  label: string;
  screen?: Screen;
  background?: string;
  className?: string;
  style?: CSSProperties;
};

export function SetupSketch({
  setup,
  label,
  screen,
  background,
  className,
  style,
}: SetupSketchProps) {
  const { width, height, colour, boxes } = sketchSetup(setup, screen);
  const behind = background ?? colour;
  const { look = {} } = setup;
  const accent = look.theme === 'custom' ? look.palette?.accent : look.accent;

  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      style={{
        display: 'block',
        width: '100%',
        borderRadius: 'var(--radius-panel)',
        background: behind ?? 'var(--muted)',
        color: behind ? 'var(--paper)' : 'var(--foreground)',
        ...style,
        ...coloursOf(look),
      }}
    >
      {boxes.map((box, index) => (
        <rect
          key={index}
          x={box.x}
          y={box.y}
          width={box.width}
          height={box.height}
          rx={radiusOf(box, look)}
          strokeWidth={2}
          style={STYLES[box.kind]}
        />
      ))}

      {accent &&
        boxes
          .filter(({ type }) => type === 'todo')
          .map((box, index) => <Tick key={index} box={box} colour={accent} />)}
    </svg>
  );
}
