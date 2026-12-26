import type { Context } from '#kit/recipe/template/context';
import { toNumber } from '#kit/recipe/template/convert';

const MOST_DECIMALS = 10;

export function decimalsIn(args: unknown[]): Intl.NumberFormatOptions {
  const decimals = args.map(toNumber).find((arg) => arg !== undefined);
  const digits = decimals && Math.min(MOST_DECIMALS, Math.max(0, Math.round(decimals)));

  return {
    ...(digits !== undefined && { minimumFractionDigits: digits, maximumFractionDigits: digits }),
    ...(args.includes('sign') && { signDisplay: 'exceptZero' }),
  };
}

export function formatNumber(
  value: unknown,
  { language }: Context,
  options: Intl.NumberFormatOptions,
) {
  const amount = toNumber(value);

  return amount === undefined
    ? undefined
    : new Intl.NumberFormat(language, { maximumFractionDigits: 2, ...options }).format(amount);
}

export function calculate(
  value: unknown,
  other: unknown,
  sum: (a: number, b: number) => number | undefined,
) {
  const [a, b] = [toNumber(value), toNumber(other)];

  return a === undefined || b === undefined ? undefined : toNumber(sum(a, b));
}
