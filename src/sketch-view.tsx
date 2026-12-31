import { createElement, type CSSProperties } from 'react';

import type { Setup } from './setup/types';
import type { Screen } from './sketch';
import { drawSetup, type DrawOptions } from './sketch-view/page';
import { screenFor } from './sketch/screen';

export { drawSetup, type DrawOptions };
export type { DrawIcon, SketchIcon } from './sketch-view/icons';
export type { CustomLook } from './sketch-view/widget';

type SetupSketchProps = Pick<DrawOptions, 'screen' | 'shade' | 'font' | 'background' | 'custom'> & {
  setup: Setup;
  label: string;
  className?: string;
  style?: CSSProperties;
};

const ofWidth = (pixels: number, { width }: Screen) => `${+((pixels / width) * 100).toFixed(4)}cqw`;

export function SetupSketch({ setup, label, className, style, ...options }: SetupSketchProps) {
  const screen = options.screen ?? screenFor(setup);

  const picture = drawSetup(setup, { ...options, screen, unit: ofWidth, flat: false });

  return createElement(
    'div',
    {
      role: 'img',
      'aria-label': label,
      className,
      style: { containerType: 'inline-size', width: '100%', overflow: 'hidden', ...style },
    },
    <div aria-hidden>{picture}</div>,
  );
}
