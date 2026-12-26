import type { Values } from '#kit/shared/values';
import type { Drawn } from '#kit/recipe/blocks/index';
import { createBudget, createContext, type Surroundings } from '#kit/recipe/template/context';
import { drawBlock } from './draw';
import { RECIPE_LIMITS } from '#kit/recipe/limits';
import { readOptions } from '#kit/recipe/options/values';
import { readSaved } from '#kit/recipe/saved';
import { imageSitesOf } from '#kit/recipe/addresses/sites';
import type { Card, Recipe } from '#kit/recipe/types';

export type DrawnRecipe = { card: Card; view: Drawn | null };

export function evaluateRecipe(
  recipe: Recipe,
  {
    options,
    data = {},
    saved,
    ...surroundings
  }: Surroundings & { options?: Values; data?: Values; saved?: unknown },
): DrawnRecipe {
  const context = createContext(
    surroundings,
    readOptions(recipe, options),
    data,
    readSaved(recipe, saved, surroundings),
  );
  const spend = createBudget(RECIPE_LIMITS.drawn);
  const surface = {
    sites: recipe.saved ? [] : imageSitesOf(recipe),
    saved: recipe.saved ?? {},
    spendBlock: () => spend(1),
  };

  return {
    card: recipe.card === 'plain' ? 'plain' : 'glass',
    view: drawBlock(recipe.view, context, surface),
  };
}
