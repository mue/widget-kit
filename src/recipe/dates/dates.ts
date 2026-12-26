import type { Moment } from '#kit/recipe/template/context';

export type ReadDate = { time: number; kind: 'instant' | 'local' | 'day' };

const DAY = 86_400_000;
const LARGEST_SECONDS = 100_000_000_000;
const LARGEST_TIME = 8_640_000_000_000_000;
const DAY_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const ISO = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/;
const OFFSET = /(Z|[+-]\d{2}:?\d{2})$/i;
const SECONDS = /^\d{9,13}(\.\d+)?$/;

const readTime = (value: number): ReadDate | undefined => {
  const time = Math.abs(value) < LARGEST_SECONDS ? value * 1000 : value;

  return Math.abs(time) <= LARGEST_TIME ? { time, kind: 'instant' } : undefined;
};

export function readDate(value: unknown): ReadDate | undefined {
  if (typeof value === 'number') {
    return readTime(value);
  }

  if (typeof value !== 'string' || value.length > 40) {
    return undefined;
  }

  if (SECONDS.test(value)) {
    return readTime(Number(value));
  }

  if (!DAY_ONLY.test(value) && !ISO.test(value)) {
    return undefined;
  }

  const isDay = DAY_ONLY.test(value);
  const hasOffset = OFFSET.test(value) && !isDay;
  const time = Date.parse(isDay || hasOffset ? value : `${value.replace(' ', 'T')}Z`);
  const kind = isDay ? 'day' : hasOffset ? 'instant' : 'local';

  return Number.isNaN(time) ? undefined : { time, kind };
}

const CLOCK: Intl.DateTimeFormatOptions = {
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
};

const MOST_CLOCKS = 20;
const clocks = new Map<string, Intl.DateTimeFormat>();

function clockIn(timeZone: string) {
  const known = clocks.get(timeZone);

  if (known) {
    return known;
  }

  if (clocks.size >= MOST_CLOCKS) {
    clocks.clear();
  }

  const clock = new Intl.DateTimeFormat('en-US', { ...CLOCK, timeZone });

  clocks.set(timeZone, clock);
  return clock;
}

export function partsAt(time: number, timeZone: string) {
  const parts = clockIn(timeZone).formatToParts(time);

  const part = (type: string) => parts.find((entry) => entry.type === type)?.value ?? '';

  return {
    year: part('year').padStart(4, '0'),
    month: part('month'),
    day: part('day'),
    hour: part('hour'),
    minute: part('minute'),
    second: part('second'),
  };
}

export function wallTime(time: number, timeZone: string) {
  const { year, month, day, hour, minute, second } = partsAt(time, timeZone);

  return Date.UTC(+year, +month - 1, +day, +hour, +minute, +second);
}

export const fromWallTime = (wall: number, timeZone: string) => {
  const guess = wall - (wallTime(wall, timeZone) - wall);

  return guess - (wallTime(guess, timeZone) - wall);
};

export const instantOf = ({ time, kind }: ReadDate, { timeZone }: Moment) => {
  return kind === 'instant' ? time : fromWallTime(time, timeZone);
};

export const today = ({ now, timeZone }: Moment) => {
  return Math.floor(wallTime(now, timeZone) / DAY) * DAY;
};

export const daysUntil = ({ time }: ReadDate, moment: Moment) => {
  return Math.round((time - today(moment)) / DAY);
};

export const isUpcoming = (date: ReadDate, moment: Moment) => {
  return date.kind === 'day' ? daysUntil(date, moment) >= 0 : instantOf(date, moment) >= moment.now;
};

export const toDay = (time: number) => new Date(time).toISOString().slice(0, 10);
