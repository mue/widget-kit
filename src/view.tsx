'use client';

import type { Drawn } from './recipe';
import { DrawnBlock } from './view/block';
import { PlainImage, PlainLink, type Parts } from './view/parts';
import { join } from './view/styles';

export { WidgetIcon } from './view/icons';
export type { SaveValue, WidgetImageProps, WidgetLinkProps } from './view/parts';

type WidgetViewProps = Partial<Parts> & { view: Drawn; className?: string };

export function WidgetView({
  view,
  image = PlainImage,
  link = PlainLink,
  onSave,
  className,
}: WidgetViewProps) {
  return (
    <div
      className={join(
        'box-border flex w-full min-w-0 flex-col text-start text-(length:--text-body) leading-normal [font-family:inherit]',
        className,
      )}
    >
      <DrawnBlock block={view} parts={{ image, link, onSave }} />
    </div>
  );
}
