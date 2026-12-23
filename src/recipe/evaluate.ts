import type { Values } from '../shared/values';
import type { Drawn } from './blocks';
import { createBudget, createContext, type Surroundings } from './context';
import { drawBlock } from './draw';
import { RECIPE_LIMITS } from './limits';
import { readOptions } from './option-values';
import { imageSitesOf } from './sites';
import type { Card, Recipe } from './types';

export type DrawnRecipe = { card: Card; view: Drawn | null };

export function evaluateRecipe(
  recipe: Recipe,
  { options, data = {}, ...surroundings }: Surroundings & { options?: Values; data?: Values },
): DrawnRecipe {
  const context = createContext(surroundings, readOptions(recipe, options), data);
  const spend = createBudget(RECIPE_LIMITS.drawn);
  const surface = { sites: imageSitesOf(recipe), spendBlock: () => spend(1) };

  return {
    card: recipe.card === 'plain' ? 'plain' : 'glass',
    view: drawBlock(recipe.view, context, surface),
  };
}
