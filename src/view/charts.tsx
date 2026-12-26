import type { DrawnProgress } from '#kit/recipe/blocks/charts/progress';
import type { DrawnSpark } from '#kit/recipe/blocks/charts/spark';
import { ACCENT, join, TINT } from './styles';

const WIDTH = 100;
const HEIGHT = 32;
const EDGE = 2;

export function lineThrough(points: number[]) {
  const lowest = Math.min(...points);
  const range = Math.max(...points) - lowest;
  const step = WIDTH / Math.max(1, points.length - 1);

  return points
    .map((point, index) => {
      const height = range ? (point - lowest) / range : 0.5;
      const y = HEIGHT - EDGE - height * (HEIGHT - EDGE * 2);

      return `${(index * step).toFixed(2)},${y.toFixed(2)}`;
    })
    .join(' ');
}

export function ProgressBlock({ percent, label, tone }: Omit<DrawnProgress, 'type'>) {
  return (
    <div
      role="progressbar"
      aria-label={label || undefined}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      className={join(TINT, 'h-2 w-full min-w-12 overflow-hidden rounded-full')}
    >
      <div
        className={join(ACCENT[tone], 'h-full rounded-full bg-current')}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

export function SparkBlock({ points, label, tone }: Omit<DrawnSpark, 'type'>) {
  return (
    <svg
      role={label ? 'img' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      className={join(ACCENT[tone], 'block h-10 w-full min-w-12 overflow-visible')}
    >
      <polyline
        points={lineThrough(points)}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
