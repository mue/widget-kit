import { useState, type KeyboardEvent } from 'react';

import type { DrawnButton } from '#kit/recipe/blocks/controls/button';
import type { DrawnCheck } from '#kit/recipe/blocks/controls/check';
import type { DrawnInput } from '#kit/recipe/blocks/controls/input';
import { RECIPE_LIMITS } from '#kit/recipe/limits';
import { WidgetIcon } from './icons';
import type { Parts } from './parts';
import { join, LINE, MUTED, TINT } from './styles';
import { Words } from './words';

type Shared = Pick<Parts, 'onSave'>;

const FOCUS = 'outline-hidden focus-visible:ring-2 focus-visible:ring-current';
const PLAIN = 'm-0 border-0 p-0 text-inherit [font-family:inherit] [text-shadow:inherit]';

export function InputBlock({
  save,
  value,
  adds,
  label,
  size,
  onSave,
}: Omit<DrawnInput, 'type'> & Shared) {
  const [draft, setDraft] = useState<string | null>(null);

  const commit = () => {
    const typed = draft?.trim();

    setDraft(null);

    if (typed === undefined || typed === value) {
      return;
    }

    onSave?.(save, adds ? [...adds, typed] : typed);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) {
      return;
    }

    if (event.key === 'Enter') {
      commit();
    } else if (event.key === 'Escape') {
      setDraft(null);
    }
  };

  return (
    <span className="flex min-w-0 flex-col">
      <input
        type="text"
        value={draft ?? value}
        aria-label={label}
        placeholder={label}
        maxLength={RECIPE_LIMITS.savedText}
        readOnly={!onSave}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={adds ? undefined : commit}
        onKeyDown={onKeyDown}
        className={join(
          PLAIN,
          'box-border bg-transparent py-1 outline-hidden placeholder:text-inherit placeholder:opacity-75',
          size === 'large'
            ? 'field-sizing-content w-auto min-w-[12ch] max-w-full text-center text-[18px]'
            : 'w-full min-w-0 text-(length:--text-body)',
        )}
      />

      <span aria-hidden className={join('h-px w-full', LINE)} />
    </span>
  );
}

export function CheckBlock({
  save,
  next,
  on,
  text,
  hidden,
  onSave,
}: Omit<DrawnCheck, 'type'> & Shared) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={on}
      aria-label={hidden ? text : undefined}
      title={hidden ? text : undefined}
      disabled={!onSave}
      onClick={() => onSave?.(save, next)}
      className={join(
        PLAIN,
        FOCUS,
        'flex w-fit max-w-full min-w-0 items-center bg-transparent gap-2.5 rounded-[6px] text-start text-(length:--text-body) leading-normal enabled:cursor-pointer',
      )}
    >
      <span
        aria-hidden
        className={join(
          TINT,
          'box-border grid size-5 shrink-0 place-items-center rounded-[6px] border-[1.5px] border-solid border-current',
        )}
      >
        {on && <WidgetIcon name="check" className="size-3.5" />}
      </span>

      {!hidden && (
        <span
          className={join('min-w-0 [overflow-wrap:break-word]', on && MUTED, on && 'line-through')}
        >
          <Words>{text}</Words>
        </span>
      )}
    </button>
  );
}

export function ButtonBlock({
  save,
  next,
  text,
  icon,
  onSave,
}: Omit<DrawnButton, 'type'> & Shared) {
  return (
    <button
      type="button"
      aria-label={icon ? text : undefined}
      title={icon ? text : undefined}
      disabled={!onSave}
      onClick={() => onSave?.(save, next)}
      className={join(
        PLAIN,
        FOCUS,
        TINT,
        'w-fit max-w-full rounded-(--radius-control) text-(length:--text-label) leading-normal font-medium enabled:cursor-pointer enabled:hover:opacity-80',
        icon ? 'p-1.5!' : 'px-3! py-1.5!',
      )}
    >
      {icon ? <WidgetIcon name={icon} className="block size-4" /> : <Words>{text}</Words>}
    </button>
  );
}
