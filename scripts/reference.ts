import { BLOCKS } from '#kit/recipe/blocks/index';
import { COMMON_OPTION_FIELDS } from '#kit/recipe/check/options';
import { COMMON_FIELDS } from '#kit/recipe/check/view';
import type { Field, Fields } from '#kit/recipe/fields';
import { FORMATTERS } from '#kit/recipe/formatters/index';
import { GROUPS, type Formatter } from '#kit/recipe/formatters/define';
import { ICON_NAMES } from '#kit/recipe/icons';
import { OPTION_TYPES } from '#kit/recipe/options/index';

const KINDS: Record<Field['kind'], string> = {
  text: 'Text',
  template: 'Text or `{…}`',
  address: 'An https address',
  number: 'A number',
  flag: '`true` or `false`',
  choice: '',
  day: 'A day, such as `2027-01-31`',
  place: 'A place',
  choices: 'A list of choices',
  block: 'A block, or a list of blocks',
  texts: 'A list of words',
  saved: 'A name in `saved`',
};

function valueOf(field: Field) {
  if (field.kind === 'number') {
    const range = field.max >= 1_000_000 ? KINDS.number : `${field.min} to ${field.max}`;

    return field.dynamic ? `${range}, or \`{…}\`` : range;
  }

  if (field.kind !== 'choice') {
    return KINDS[field.kind];
  }

  const values =
    field.values.length > 12
      ? 'One of the names below'
      : field.values.map((value) => `\`${value}\``).join(', ');

  return field.dynamic ? `${values}, or \`{…}\`` : values;
}

function tableOf(fields: Fields) {
  const rows = Object.entries(fields).map(([name, field]) => {
    const fallback = field.required ? 'Needed' : (field.fallback ?? '');

    return `| \`${name}\` | ${valueOf(field)} | ${fallback} | ${field.summary} |`;
  });

  return ['| Part | Value | Default | What it does |', '| --- | --- | --- | --- |', ...rows].join(
    '\n',
  );
}

const page = (title: string, description: string, ...parts: string[]) => {
  return `${[`---\ntitle: ${title}\ndescription: ${description}\n---`, ...parts].join('\n\n')}\n`;
};

const code = (text: string) => `\`\`\`json\n${text}\n\`\`\``;
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const blocksPage = () => {
  return page(
    'Blocks',
    'The parts a widget is built from.',
    'A view is one block, or a list of blocks that go under each other. Each block starts with its own name. The other parts are up to you, unless the table says they are needed.',
    'A block with nothing to show is left out, so you don’t need to hide it yourself.',
    ...BLOCKS.flatMap(({ name, summary, example, main, fields }) => [
      `## ${capital(name)}`,
      summary,
      code(example),
      tableOf({ [name]: main, ...fields }),
    ]),
    '## Showing and hiding',
    'These work on every block.',
    tableOf(COMMON_FIELDS),
    code('{ "badge": "Windy", "when": "{data.wind | above:40}" }'),
    'Nothing, zero, `false` and an empty list all count as nothing.',
    '## Icons',
    `${ICON_NAMES.map((name) => `\`${name}\``).join(', ')}.`,
    'You can see them all at [lucide.dev](https://lucide.dev/icons).',
  );
};

const signatureOf = ({ name, args = [], repeats }: Formatter) => {
  const given = args.map((arg) => (arg.required ? `:${arg.name}` : `[:${arg.name}]`)).join('');

  return `${name}${given}${repeats ? ':…' : ''}`;
};

const formatterPart = (formatter: Formatter) => {
  const { name, args, summary, example } = formatter;
  const shape = args ? `Write it as \`${signatureOf(formatter)}\`.` : '';
  const given = example.data ? ` when the data is \`${JSON.stringify(example.data)}\`` : '';

  return [
    `### ${name}`,
    [summary, shape].filter(Boolean).join(' '),
    `\`${example.template}\` gives \`${example.gives}\`${given}.`,
  ];
};

const formattersPage = () => {
  return page(
    'Formatters',
    'Turn raw data into something people can read.',
    'Put a formatter after a `|`. Use as many as you like, and they run from left to right.',
    code('{ "text": "{data.name | lower | title}" }'),
    'Some need more information, which goes after a `:`. Square brackets below mean you can leave that part out. It can be a word, a number, or another value such as `options.currency`. Put it in single quotes if it has a `:`, `|` or bracket in it.',
    code('{ "value": "{data.price | currency:options.currency}" }'),
    'Numbers and dates follow the reader’s own language. The results below are for British English on 23 December 2026.',
    ...GROUPS.flatMap((group) => [
      `## ${group}`,
      ...FORMATTERS.filter((formatter) => formatter.group === group).flatMap(formatterPart),
    ]),
  );
};

const optionsPage = () => {
  return page(
    'Options',
    'Let people change your widget.',
    'Each option becomes a setting next to the widget. Use its value anywhere with `{options.key}`.',
    'Always give a default that works, so the widget shows something as soon as it is added.',
    '## Every option',
    tableOf(COMMON_OPTION_FIELDS),
    ...OPTION_TYPES.flatMap(({ name, summary, example, fields }) => [
      `## ${capital(name)}`,
      summary,
      code(example),
      tableOf(fields),
    ]),
  );
};

export const referencePages: Record<string, () => string> = {
  'docs/blocks.md': blocksPage,
  'docs/formatters.md': formattersPage,
  'docs/options.md': optionsPage,
};
