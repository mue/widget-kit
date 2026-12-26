import { toNumber, toText } from '#kit/recipe/template/convert';
import { decimalsIn, formatNumber } from './numbers';
import type { Formatter } from '#kit/recipe/formatters/define';

const CODE = /^[A-Z]{3}$/;

const smallAmountDigits = (amount = 0) => {
  return amount !== 0 && Math.abs(amount) < 1 ? 4 : undefined;
};

export const currency: Formatter = {
  name: 'currency',
  group: 'Numbers',
  summary:
    'Writes an amount of money. Give the currency code, then the decimals if you want to choose them.',
  example: {
    template: '{data.price | currency:GBP}',
    data: { price: 36756.5 },
    gives: '£36,756.50',
  },
  args: [
    { name: 'code', kind: 'text', required: true },
    { name: 'decimals', kind: 'number' },
  ],

  run: (value, [code, decimals], context) => {
    const currency = toText(code).toUpperCase();
    const digits = toNumber(decimals) ?? smallAmountDigits(toNumber(value));

    return CODE.test(currency)
      ? formatNumber(value, context, { ...decimalsIn([digits]), style: 'currency', currency })
      : undefined;
  },
};
