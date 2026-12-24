import { above } from './above';
import { at } from './at';
import { below } from './below';
import { compact } from './compact';
import { count } from './count';
import { countdown } from './countdown';
import { currency } from './currency';
import { date } from './date';
import { days } from './days';
import { fallback } from './default';
import { divide } from './divide';
import { end } from './end';
import { first } from './first';
import { get } from './get';
import { has } from './has';
import { choose } from './if';
import { is } from './is';
import { join } from './join';
import { last } from './last';
import { lower } from './lower';
import { minus } from './minus';
import { number } from './number';
import { part } from './part';
import { percent } from './percent';
import { pick } from './pick';
import { plus } from './plus';
import { random } from './random';
import { relative } from './relative';
import { round } from './round';
import { shift } from './shift';
import { skip } from './skip';
import { steps } from './steps';
import { streak } from './streak';
import { through } from './through';
import { time } from './time';
import { times } from './times';
import { title } from './title';
import { truncate } from './truncate';
import { upcoming } from './upcoming';
import { upper } from './upper';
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
