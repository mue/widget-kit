import { toNumber, toText } from '#kit/recipe/template/convert';
import { findFormatter, FORMATTERS } from '#kit/recipe/formatters/index';
import type { Formatter } from '#kit/recipe/formatters/define';
import { RECIPE_LIMITS } from '#kit/recipe/limits';
import {
  expressionsIn,
  isPath,
  parseTemplate,
  TemplateError,
  type Expression,
  type Operand,
  type Part,
  type Step,
} from '#kit/recipe/template/template';
import type { Scope } from './scope';
import { didYouMean, listOf, quote } from './suggest';

function checkKey(kind: string, key: string | undefined, known: string[]) {
  if (key !== undefined && known.includes(key)) {
    return null;
  }

  const name = quote(`${kind}.${key ?? ''}`);
  const help = known.length ? ` There is ${listOf(known.map((other) => `${kind}.${other}`))}.` : '';

  return `${name} is not in this widget’s ${kind}.${didYouMean(key ?? '', known) || help}`;
}

function checkOperand(operand: Operand, path: string, scope: Scope) {
  if (!isPath(operand)) {
    return;
  }

  const [source, key] = operand.path;
  scope.used.add(operand.path.slice(0, 2).join('.'));

  if (source === 'item' && !scope.insideList) {
    scope.report.error(path, 'item only works inside a list. Use data. or options. here.');
  }

  const problem =
    source === 'options'
      ? checkKey('options', key, scope.options)
      : source === 'data'
        ? checkKey('data', key, scope.sources)
        : source === 'saved'
          ? checkKey('saved', key, Object.keys(scope.saved))
          : null;

  if (problem) {
    scope.report.error(path, problem);
  }
}

function describeArgs({ args = [], repeats }: Formatter) {
  const names = args.map(({ name, values }) => (values ? values.join(' or ') : name));

  return `${names.join(':')}${repeats ? ':…' : ''}`;
}

function checkArgs(formatter: Formatter, { name, args: given }: Step, path: string, scope: Scope) {
  const { args = [], repeats } = formatter;
  const required = args.filter((arg) => arg.required).length;

  if (given.length < required) {
    scope.report.error(
      path,
      `${name} needs more after it. Write it as ${name}:${describeArgs(formatter)}.`,
    );
  } else if (given.length > args.length && !repeats) {
    scope.report.error(path, `${name} has too many values after it.`);
  }

  given.forEach((operand, index) => {
    const arg = args[index];

    if (isPath(operand) || !arg) {
      return;
    }

    if (arg.kind === 'number' && toNumber(operand.literal) === undefined) {
      const isFlag = args.some((other) => other.values?.includes(toText(operand.literal)));

      if (!isFlag) {
        scope.report.error(
          path,
          `${name} needs a number for ${arg.name}, not ${quote(toText(operand.literal))}.`,
        );
      }
    } else if (arg.values && !arg.values.includes(toText(operand.literal))) {
      const word = toText(operand.literal);

      scope.report.error(
        path,
        `${name} doesn’t know ${quote(word)}. Use ${listOf(arg.values)}.${didYouMean(word, arg.values)}`,
      );
    }
  });
}

const FORMATTER_NAMES = FORMATTERS.map(({ name }) => name);

export function checkExpression({ source, steps }: Expression, path: string, scope: Scope) {
  checkOperand(source, path, scope);

  for (const step of steps) {
    const formatter = findFormatter(step.name);

    step.args.forEach((arg) => checkOperand(arg, path, scope));

    if (formatter) {
      checkArgs(formatter, step, path, scope);
    } else {
      scope.report.warn(
        path,
        `There is no formatter called ${quote(step.name)}, so this shows nothing.${didYouMean(step.name, FORMATTER_NAMES)}`,
      );
    }
  }
}

export function checkTemplate(template: string, path: string, scope: Scope): Part[] | null {
  if (template.length > RECIPE_LIMITS.template) {
    scope.report.error(path, `This is too long. The most is ${RECIPE_LIMITS.template} characters.`);
    return null;
  }

  try {
    const parts = parseTemplate(template);

    expressionsIn(parts).forEach((expression) => checkExpression(expression, path, scope));

    return parts;
  } catch (error) {
    if (!(error instanceof TemplateError)) {
      throw error;
    }

    scope.report.error(
      path,
      `In ${quote(template)}, ${error.message}. To show a bracket, write it twice.`,
    );

    return null;
  }
}
