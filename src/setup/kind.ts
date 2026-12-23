import type { Setup } from './types';

const isEmpty = (part: object | undefined) => !part || Object.keys(part).length === 0;

export type SetupKind = 'page' | 'widgets' | 'nothing';

export function kindOf({ look, packs, controls, widgets = [] }: Setup): SetupKind {
  const hasPage = [look, packs, controls].some((part) => !isEmpty(part));

  if (hasPage || widgets.some(({ place }) => place !== undefined)) {
    return 'page';
  }

  return widgets.length ? 'widgets' : 'nothing';
}
