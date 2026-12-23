import type { Values } from '../shared/values';
import { buildFixedAddress } from './address';
import { createContext, type Surroundings } from './context';
import { RECIPE_LIMITS } from './limits';
import { readOptions } from './option-values';
import { parseSafely } from './resolve';
import type { Recipe, RecipeSource } from './types';

export type RecipeRequest = { name: string; url: string; every: number };
export type MissingRequest = { name: string; missing: string[] };

const MINUTE = 60_000;

const refreshOf = ({ every = RECIPE_LIMITS.minutesDefault }: RecipeSource) => {
  return (
    Math.min(RECIPE_LIMITS.minutesMax, Math.max(RECIPE_LIMITS.minutesMin, every || 0)) * MINUTE
  );
};

export function buildRequests(
  recipe: Recipe,
  { options, ...surroundings }: Surroundings & { options?: Values },
): (RecipeRequest | MissingRequest)[] {
  const context = createContext(surroundings, readOptions(recipe, options), {});

  return Object.entries(recipe.data ?? {})
    .slice(0, RECIPE_LIMITS.sources)
    .map(([name, source]) => {
      const built = buildFixedAddress(parseSafely(source.url), context);

      return 'address' in built
        ? { name, url: built.address, every: refreshOf(source) }
        : { name, missing: built.missing };
    });
}
