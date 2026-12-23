import type { OptionType } from './define';

export const toggle: OptionType = {
  name: 'switch',
  summary: 'On or off.',
  example: '{ "key": "chart", "type": "switch", "label": "Show the chart", "default": true }',
  sharing: 'look',
  fields: { default: { kind: 'flag', summary: 'Whether it starts on.' } },
  fallback: false,
  read: (value) => (typeof value === 'boolean' ? value : undefined),
};
