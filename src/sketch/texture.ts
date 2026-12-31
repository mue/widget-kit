import type { Look } from '#kit/setup/types';

type Unit = (pixels: number) => string;

const square = (side: string) => `${side} ${side}`;

const svg = (side: number, content: string) => {
  const picture = `<svg xmlns='http://www.w3.org/2000/svg' width='${side}' height='${side}' viewBox='0 0 ${side} ${side}'>${content}</svg>`;

  return `url("data:image/svg+xml,${encodeURIComponent(picture)}")`;
};

const NOISE =
  "<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='200' height='200' filter='url(#n)'/>";

type Pattern = { side: number; content: string };

const PATTERNS: Record<string, Pattern> = {
  dots: { side: 18, content: "<circle cx='9' cy='9' r='1.5' fill='#fff'/>" },
  grid: { side: 32, content: "<path d='M16 0V32M0 16H32' stroke='#fff'/>" },
  lines: { side: 16, content: "<path d='M-4 4 4 -4M0 16 16 0M12 20 20 12' stroke='#fff'/>" },
  grain: { side: 200, content: NOISE },
};

const VIGNETTE = 'radial-gradient(ellipse at center, transparent 45%, #000 120%)';

export type Texture = { backgroundImage: string; backgroundSize?: string; opacity: number };

export function textureOf({ background = {} }: Look, unit: Unit): Texture | null {
  const { texture = 'none', textureAmount = 20, textureSize = 100 } = background;
  const opacity = textureAmount / 100;

  if (texture === 'vignette') {
    return { backgroundImage: VIGNETTE, opacity };
  }

  const pattern = Object.hasOwn(PATTERNS, texture) ? PATTERNS[texture] : undefined;

  return pattern
    ? {
        backgroundImage: svg(pattern.side, pattern.content),
        backgroundSize: square(unit((pattern.side * textureSize) / 100)),
        opacity,
      }
    : null;
}
