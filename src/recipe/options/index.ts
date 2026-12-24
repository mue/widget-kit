import { choice } from './choice';
import { date } from './date';
import type { OptionType } from './define';
import { list } from './list';
import { number } from './number';
import { place } from './place';
import { toggle } from './switch';
import { text } from './text';

export const OPTION_TYPES: OptionType[] = [text, number, choice, list, toggle, date, place];

const BY_NAME = new Map(OPTION_TYPES.map((type) => [type.name, type]));

export const findOptionType = (name: string) => BY_NAME.get(name);
