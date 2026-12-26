import { knownTimeZone, type Context } from '#kit/recipe/template/context';
import { toText } from '#kit/recipe/template/convert';
import { daysUntil, instantOf, type ReadDate } from '#kit/recipe/dates/dates';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export const zoneIn = (args: unknown[], styles: object) => {
  return args.map(toText).find((arg) => arg && !Object.hasOwn(styles, arg));
};

export function formatDate(
  { time, kind }: ReadDate,
  style: Intl.DateTimeFormatOptions,
  zone: string | undefined,
  { language, timeZone }: Context,
) {
  const shown = kind === 'instant' ? knownTimeZone(zone ?? timeZone, timeZone) : 'UTC';

  return new Intl.DateTimeFormat(language, { ...style, timeZone: shown }).format(time);
}

const RELATIVE_STEPS = [
  { unit: 'year', size: 365 * DAY, from: 365 * DAY },
  { unit: 'month', size: 30 * DAY, from: 60 * DAY },
  { unit: 'day', size: DAY, from: DAY },
  { unit: 'hour', size: HOUR, from: HOUR },
  { unit: 'minute', size: MINUTE, from: 0 },
] as const;

export function relativeText(date: ReadDate, context: Context) {
  const isDay = date.kind === 'day';

  const distance = isDay ? daysUntil(date, context) * DAY : instantOf(date, context) - context.now;

  const steps = isDay ? RELATIVE_STEPS.slice(0, 3) : RELATIVE_STEPS;
  const step = steps.find(({ from }) => Math.abs(distance) >= from) ?? steps.at(-1)!;

  return new Intl.RelativeTimeFormat(context.language, { numeric: 'auto' }).format(
    Math.round(distance / step.size),
    step.unit,
  );
}

const amountOf = (amount: number, unit: 'day' | 'hour' | 'minute', language: string) => {
  return new Intl.NumberFormat(language, { style: 'unit', unit, unitDisplay: 'long' }).format(
    amount,
  );
};

export function countdownText(date: ReadDate, context: Context) {
  const { language, now } = context;

  if (date.kind === 'day') {
    const days = daysUntil(date, context);

    return days > 0
      ? amountOf(days, 'day', language)
      : days === 0
        ? relativeText(date, context)
        : '';
  }

  const minutes = Math.ceil((instantOf(date, context) - now) / MINUTE);

  if (minutes < 0) {
    return '';
  }

  const parts = [
    [Math.floor(minutes / 1440), 'day'],
    [Math.floor(minutes / 60) % 24, 'hour'],
    [minutes % 60, 'minute'],
  ] as const;

  const first = parts.findIndex(([amount]) => amount > 0);

  const shown = parts
    .slice(first === -1 ? 2 : first)
    .slice(0, 2)
    .filter(([amount], index) => amount > 0 || (index === 0 && minutes === 0))
    .map(([amount, unit]) => amountOf(amount, unit, language));

  return new Intl.ListFormat(language, { type: 'unit', style: 'long' }).format(shown);
}
