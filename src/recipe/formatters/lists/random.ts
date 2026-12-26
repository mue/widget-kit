import { toList, toText } from '#kit/recipe/template/convert';
import { wallTime } from '#kit/recipe/dates/dates';
import type { Formatter } from '#kit/recipe/formatters/define';

const LENGTHS: Record<string, number> = { minute: 60_000, hour: 3_600_000, day: 86_400_000 };
const PERIODS = ['day', 'hour', 'minute', 'visit'];

function scramble(seed: number) {
  let mixed = Math.imul(seed ^ (seed >>> 16), 0x45d9f3b);

  mixed = Math.imul(mixed ^ (mixed >>> 16), 0x45d9f3b);
  return (mixed ^ (mixed >>> 16)) >>> 0;
}

export const random: Formatter = {
  name: 'random',
  group: 'Lists',
  summary:
    'Takes one thing from a list, and another one each day. Choose hour, minute or visit to change it more often.',
  example: { template: '{data.words | random:day}', data: { words: ['Hello'] }, gives: 'Hello' },
  args: [{ name: 'how often', kind: 'text', values: PERIODS }],
  usesClock: true,
  run: (value, [often], context) => {
    const list = toList(value, context);
    const length = LENGTHS[toText(often) || 'day'];
    const local = wallTime(context.now, context.timeZone);
    const seed = length ? Math.floor(local / length) : context.seed;

    return list.length ? list[scramble(seed) % list.length] : undefined;
  },
};
