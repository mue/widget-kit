import { above } from './choosing/above';
import { at } from './dates/at';
import { below } from './choosing/below';
import { compact } from './numbers/compact';
import { count } from './lists/count';
import { countdown } from './dates/countdown';
import { currency } from './numbers/currency';
import { date } from './dates/date';
import { days } from './dates/days';
import { fallback } from './choosing/default';
import { divide } from './numbers/divide';
import { end } from './dates/end';
import { first } from './lists/first';
import { get } from './lists/get';
import { has } from './choosing/has';
import { choose } from './choosing/if';
import { is } from './choosing/is';
import { join } from './lists/join';
import { last } from './lists/last';
import { lower } from './words/lower';
import { minus } from './numbers/minus';
import { number } from './numbers/number';
import { part } from './dates/part';
import { percent } from './numbers/percent';
import { pick } from './lists/pick';
import { plus } from './numbers/plus';
import { random } from './lists/random';
import { relative } from './dates/relative';
import { round } from './numbers/round';
import { shift } from './dates/shift';
import { skip } from './lists/skip';
import { steps } from './choosing/steps';
import { streak } from './dates/streak';
import { through } from './dates/through';
import { time } from './dates/time';
import { times } from './numbers/times';
import { title } from './words/title';
import { truncate } from './words/truncate';
import { upcoming } from './lists/upcoming';
import { upper } from './words/upper';
import type { Formatter } from './define';

export const FORMATTERS: Formatter[] = [
  number,
  currency,
  percent,
  compact,
  round,
  plus,
  minus,
  times,
  divide,
  date,
  time,
  relative,
  countdown,
  at,
  shift,
  part,
  through,
  end,
  days,
  streak,
  title,
  upper,
  lower,
  truncate,
  fallback,
  choose,
  is,
  has,
  above,
  below,
  steps,
  first,
  last,
  random,
  skip,
  count,
  join,
  get,
  pick,
  upcoming,
];

const BY_NAME = new Map(FORMATTERS.map((formatter) => [formatter.name, formatter]));

export const findFormatter = (name: string) => BY_NAME.get(name);
