import type { Context } from './context';
import { getKey, isEmpty, toText } from './convert';
import { findFormatter } from '#kit/recipe/formatters/index';
import { RECIPE_LIMITS } from '#kit/recipe/limits';
import { isPath, parseTemplate, TemplateError, type Expression, type Operand } from './template';

const STEP_WORK = 20;

function readSource(source: string, { options, data, now, item, saved }: Context): unknown {
  const sources: Record<string, unknown> = { options, data, now, item, saved };

  return sources[source];
}

function readOperand(operand: Operand, context: Context): unknown {
  if (!isPath(operand)) {
    return operand.literal;
  }

  const [source, ...keys] = operand.path;

  return keys.reduce(getKey, readSource(source!, context));
}

export function resolveExpression({ source, steps }: Expression, context: Context): unknown {
  if (!context.spend(1 + steps.length * STEP_WORK)) {
    return undefined;
  }

  return steps.reduce(
    (value, { name, args }) => {
      const formatter = findFormatter(name);

      if (!formatter || (isEmpty(value) && !formatter.acceptsEmpty)) {
        return undefined;
      }

      return formatter.run(
        value,
        args.map((arg) => readOperand(arg, context)),
        context,
      );
    },
    readOperand(source, context),
  );
}

export function parseSafely(template: string) {
  try {
    return parseTemplate(template);
  } catch (error) {
    if (error instanceof TemplateError) {
      return [];
    }

    throw error;
  }
}

export function resolveText(template: string, context: Context) {
  const text = parseSafely(template)
    .map((part) => (typeof part === 'string' ? part : toText(resolveExpression(part, context))))
    .join('');

  return text.slice(0, RECIPE_LIMITS.text).toWellFormed().trim();
}

export function resolveValue(template: string, context: Context): unknown {
  const parts = parseSafely(template);
  const [only] = parts;

  return parts.length === 1 && typeof only === 'object'
    ? resolveExpression(only, context)
    : resolveText(template, context);
}
