import type { IconName } from '#kit/recipe/icons';
import type { Recipe } from '#kit/recipe/types';
import type { SetupWidget } from '#kit/setup/types';

type About = {
  name: string;
  description: string;
  type: 'widget';
  author: string;
  version?: string;
  icon?: IconName;
  icon_url?: string;
  screenshot_url?: string;
  keywords?: string[];
  category_tags?: string[];
};

export type CustomItem = About & { recipe: Recipe; items?: undefined };
export type ReadyItem = About & { items: SetupWidget[]; recipe?: undefined };
export type WidgetItem = CustomItem | ReadyItem;
