import type { Context } from '#kit/recipe/template/context';
import { wallTime, type ReadDate } from '#kit/recipe/dates/dates';

export const PERIODS = ['day', 'week', 'month', 'year'];

const DAY = 86_400_000;

export function periodAround({ time, kind }: ReadDate, period: string, { timeZone }: Context) {
  const at = kind === 'instant' ? wallTime(time, timeZone) : time;
  const date = new Date(at);
  const [year, month] = [date.getUTCFullYear(), date.getUTCMonth()];
  const midnight = Math.floor(at / DAY) * DAY;
  const monday = midnight - ((date.getUTCDay() + 6) % 7) * DAY;

  const ranges: Record<string, [number, number]> = {
    day: [midnight, midnight + DAY],
    week: [monday, monday + 7 * DAY],
    month: [Date.UTC(year, month), Date.UTC(year, month + 1)],
    year: [Date.UTC(year, 0), Date.UTC(year + 1, 0)],
  };

  const range = Object.hasOwn(ranges, period) ? ranges[period] : undefined;

  return range && Number.isFinite(range[1]) ? { at, start: range[0], end: range[1] } : undefined;
}
