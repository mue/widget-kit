import type { CSSProperties } from 'react';

import type { Setup } from './setup/types';
import { sketchSetup, type Screen, type SketchBox } from './sketch';

const RADIUS = { text: 8, card: 20, button: 22, field: 22 };

const radiusOf = ({ kind, width, height }: SketchBox) => {
  return kind === 'text' && width === height ? height / 2 : Math.min(RADIUS[kind], height / 2);
};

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
      }}
    >
      {boxes.map((box, index) => (
        <rect
          key={index}
          x={box.x}
          y={box.y}
          width={box.width}
          height={box.height}
          rx={radiusOf(box)}
          strokeWidth={2}
          style={STYLES[box.kind]}
        />
      ))}
    </svg>
  );
}
