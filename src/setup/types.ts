import type { Values } from '#kit/shared/values';

export const SETUP_VERSION = 1;

export const ANCHORS = [
  'top-left',
  'top',
  'top-right',
  'left',
  'center',
  'right',
  'bottom-left',
  'bottom',
  'bottom-right',
] as const;

export const COLUMNS = ['left', 'center', 'right'] as const;

export type Anchor = (typeof ANCHORS)[number];
export type Column = (typeof COLUMNS)[number];
export type PinnedPlace = [anchor: Anchor, x: number, y: number];
export type Place = Column | PinnedPlace;

export type Font = { family: string; weight: string; style: string };

export type BackgroundLook = {
  enabled?: boolean;
  type?: string;
  colour?: string;
  blur?: number;
  brightness?: number;
  filter?: string;
  filterAmount?: number;
  transition?: boolean;
  photoInformation?: boolean;
  texture?: string;
  textureAmount?: number;
  textureSize?: number;
  moving?: boolean;
  movingSpeed?: string;
  fit?: string;
  photoMap?: boolean;
  mapCrosshair?: boolean;
};

export type PhotoInfoLook = {
  zoom?: number;
  layout?: string;
  title?: boolean;
  colour?: string;
  font?: Partial<Font>;
  surface?: Partial<SurfaceLook> & { custom?: boolean };
};

export type SurfaceLook = {
  background: string;
  colour: string;
  opacity: number;
  blur: number;
  radius: number;
  border: number;
  borderColour: string;
  shadow: string;
  padding: number;
};

export type Palette = { background: string; text: string; accent: string };

export type Look = {
  theme?: string;
  palette?: Partial<Palette>;
  accent?: string;
  widgetStyle?: string;
  textShadow?: string;
  animations?: boolean;
  themeWidgets?: boolean;
  widgetSize?: number;
  widgetFont?: Partial<Font>;
  widgetColour?: string;
  surface?: Partial<SurfaceLook>;
  styles?: string;
  background?: BackgroundLook;
  photoInfo?: PhotoInfoLook;
};

export type GroupMember = {
  type: string;
  width?: number;
  height?: number;
  settings?: Values;
};

export type SetupWidget = GroupMember & {
  place?: Place;
  items?: GroupMember[];
};

export type Setup = {
  v: number;
  name?: string;
  look?: Look;
  packs?: string[];
  controls?: Record<string, PinnedPlace>;
  widgets?: SetupWidget[];
};

export type StateWidget = {
  id: string;
  type: string;
  place?: Place;
  width?: number | null;
  height?: number | null;
  settings: Values;
  items?: StateWidget[];
};

export type SetupState = {
  name?: string;
  look: Look;
  packs?: string[];
  controls?: Record<string, PinnedPlace>;
  widgets: StateWidget[];
};

export type DropReason =
  | 'not-a-setup'
  | 'newer-version'
  | 'unknown-field'
  | 'unknown-widget'
  | 'unknown-setting'
  | 'wrong-value'
  | 'private'
  | 'unsafe'
  | 'recipe'
  | 'too-many';

export type Dropped = { path: string; reason: DropReason };
export type Drop = (path: string, reason: DropReason) => void;
