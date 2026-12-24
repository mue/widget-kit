import type { Report } from '../../shared/problems';

export type Scope = {
  report: Report;
  options: string[];
  sources: string[];
  sites: string[];
  used: Set<string>;
  insideList: boolean;
  itemIsSaved?: boolean;
  saved: Record<string, string>;
  blocks: { left: number };
};
