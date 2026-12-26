import type { ComponentType, ReactNode } from 'react';

import type { DrawnImage } from '#kit/recipe/blocks/pictures/image';
import type { DrawnLink } from '#kit/recipe/blocks/words/link';
import type { SavedValue } from '#kit/recipe/saved';
import { join, MUTED, TINT } from './styles';
import { Words } from './words';

export type WidgetImageProps = { src: string; alt: string; className: string };
export type WidgetLinkProps = { href: string; className: string; children: ReactNode };

export type SaveValue = (key: string, value: SavedValue) => void;

export type Parts = {
  onSave?: SaveValue;
  image: ComponentType<WidgetImageProps>;
  link: ComponentType<WidgetLinkProps>;
};

const IMAGE_SIZE = {
  small: 'size-10 shrink-0',
  medium: 'size-20 shrink-0',
  large: 'w-full',
};

const showLoaded = (element: HTMLImageElement | null) => {
  if (element?.complete && element.naturalWidth) {
    element.dataset.loaded = '';
  }
};

export function PlainImage({ src, alt, className }: WidgetImageProps) {
  return (
    <img
      ref={showLoaded}
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      draggable={false}
      onLoad={({ currentTarget }) => showLoaded(currentTarget)}
      className={join(
        className,
        'opacity-0 transition-opacity duration-500 data-loaded:opacity-100 motion-reduce:transition-none',
      )}
    />
  );
}

export function PlainLink(props: WidgetLinkProps) {
  return <a target="_blank" rel="noopener noreferrer" {...props} />;
}

export function ImageBlock({
  address,
  alt,
  size,
  shape,
  image: Image,
}: Omit<DrawnImage, 'type'> & Pick<Parts, 'image'>) {
  const isRound = shape === 'round';

  return (
    <div
      className={join(
        TINT,
        IMAGE_SIZE[size],
        size === 'large' && (isRound ? 'aspect-square' : 'aspect-[4/3]'),
        isRound ? 'rounded-full' : 'rounded-(--radius-control)',
        'overflow-hidden',
      )}
    >
      <Image
        key={address}
        src={address}
        alt={alt}
        className="block size-full border-0 object-cover"
      />
    </div>
  );
}

export function LinkBlock({
  address,
  text,
  size,
  link: Link,
}: Omit<DrawnLink, 'type'> & Pick<Parts, 'link'>) {
  return (
    <Link
      href={address}
      className={join(
        size === 'small'
          ? join(MUTED, 'text-(length:--text-caption)')
          : 'text-(length:--text-body) text-inherit',
        'box-border w-fit max-w-full cursor-pointer rounded-[4px] leading-normal underline decoration-1 underline-offset-[0.22em] outline-hidden [overflow-wrap:break-word] hover:decoration-2 focus-visible:ring-2 focus-visible:ring-current',
      )}
    >
      <Words>{text}</Words>
    </Link>
  );
}
