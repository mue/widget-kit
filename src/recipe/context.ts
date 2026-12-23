import type { Values } from '../shared/values';
import { RECIPE_LIMITS } from './limits';

export type Moment = {
  now: number;
  language: string;
  timeZone: string;
  hour12?: boolean;
};

export type Context = Moment & {
  options: Values;
  data: Values;
  item?: unknown;
  spend: (amount: number) => boolean;
};

export function createBudget(amount: number) {
  let left = amount;

  return (spent: number) => {
    left -= spent;

    return left >= 0;
  };
}

function knownLanguage(language: string) {
  try {
    return Intl.getCanonicalLocales(language.replaceAll('_', '-'))[0] ?? 'en-GB';
  } catch {
    return 'en-GB';
  }
}

export function knownTimeZone(timeZone: string | undefined, fallback?: string) {
  try {
    return new Intl.DateTimeFormat('en-GB', { timeZone }).resolvedOptions().timeZone;
  } catch {
    return fallback ?? new Intl.DateTimeFormat('en-GB').resolvedOptions().timeZone;
  }
}

export type Surroundings = {
  now: number | Date;
  language?: string;
  timeZone?: string;
  hour12?: boolean;
};

export function createContext(
  { now, language = 'en-GB', timeZone, hour12 }: Surroundings,
  options: Values,
  data: Values,
): Context {
  return {
    now: Number(now),
    language: knownLanguage(language),
    timeZone: knownTimeZone(timeZone),
    hour12,
    options,
    data,
    spend: createBudget(RECIPE_LIMITS.work),
  };
}
