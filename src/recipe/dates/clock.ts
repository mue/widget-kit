import { findFormatter } from '#kit/recipe/formatters/index';
import { isPath } from '#kit/recipe/template/template';
import type { Recipe } from '#kit/recipe/types';
import { expressionsOf } from '#kit/recipe/template/walk';

export function usesClock(recipe: Recipe) {
  return expressionsOf(recipe).some(({ source, steps }) => {
    return (
      (isPath(source) && source.path[0] === 'now') ||
      steps.some(({ name, args }) => {
        return (
          findFormatter(name)?.usesClock || args.some((arg) => isPath(arg) && arg.path[0] === 'now')
        );
      })
    );
  });
}

export function usesSeconds(recipe: Recipe) {
  return expressionsOf(recipe).some(({ steps }) => {
    return steps.some(({ name, args: [arg] }) => {
      return name === 'part' && arg !== undefined && !isPath(arg) && arg.literal === 'second';
    });
  });
}
