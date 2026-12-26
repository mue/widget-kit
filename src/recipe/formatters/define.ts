import type { Context } from '#kit/recipe/template/context';

export type Argument = {
  name: string;
  kind: 'text' | 'number' | 'any';
  required?: boolean;
  values?: readonly string[];
};

export type FormatterExample = {
  template: string;
  data?: Record<string, unknown>;
  gives: string;
};

export const GROUPS = ['Numbers', 'Dates and times', 'Words', 'Choosing', 'Lists'] as const;

export type Formatter = {
  name: string;
  group: (typeof GROUPS)[number];
  summary: string;
  example: FormatterExample;
  args?: Argument[];
  repeats?: boolean;
  acceptsEmpty?: boolean;
  usesClock?: boolean;
  run: (value: unknown, args: unknown[], context: Context) => unknown;
};
