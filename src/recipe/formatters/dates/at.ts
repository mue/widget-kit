import { isEmpty, toText } from '#kit/recipe/template/convert';
import { readDate } from '#kit/recipe/dates/dates';
import type { Formatter } from '#kit/recipe/formatters/define';

export const at: Formatter = {
  name: 'at',
  group: 'Dates and times',
  summary: 'Puts a date and a time together, for services that send them apart.',
  example: {
    template: '{data.day | at:data.hour | time:UTC}',
    data: { day: '2027-03-01', hour: '18:00:00Z' },
    gives: '18:00',
  },
  args: [{ name: 'time', kind: 'any', required: true }],

  run: (value, [time]) => {
    const joined = `${toText(value)}T${toText(time)}`;

    return isEmpty(time) || !readDate(joined) ? value : joined;
  },
};
