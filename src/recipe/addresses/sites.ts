import { fixedHostOf } from './address';
import { parseSafely } from '#kit/recipe/template/resolve';
import type { Recipe } from '#kit/recipe/types';
import { blocksIn } from '#kit/recipe/template/walk';

const fixedHosts = (templates: unknown[]) => {
  return templates
    .map((template) => (typeof template === 'string' ? fixedHostOf(parseSafely(template)) : null))
    .filter((host) => typeof host === 'string');
};

const unique = (hosts: string[]) => [...new Set(hosts)].toSorted();

export function imageSitesOf({ images = [], view }: Recipe) {
  return unique([...images, ...fixedHosts(blocksIn(view).map(({ block }) => block.image))]);
}

export function sitesOf(recipe: Recipe) {
  const addresses = Object.values(recipe.data ?? {}).map(({ url }) => url);

  return unique([...fixedHosts(addresses), ...imageSitesOf(recipe)]);
}

export function newSites(before: Recipe, after: Recipe) {
  const known = sitesOf(before);

  return sitesOf(after).filter((site) => !known.includes(site));
}
