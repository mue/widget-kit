import type { Values } from '../shared/values';
import type { Drawn } from './blocks';
import { createBudget, createContext, type Surroundings } from './context';
import { drawBlock } from './draw';
import { RECIPE_LIMITS } from './limits';
import { readOptions } from './option-values';
import { readSaved } from './saved';
import { imageSitesOf } from './sites';
import type { Card, Recipe } from './types';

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
