import type { GroupMember, Look, Setup, SetupWidget } from '#kit/setup/types';
import { getPath, setPath, type Values } from '#kit/shared/values';
import { alphaOf } from './contrast';

type Check = (value: unknown) => boolean;

const flag: Check = (value) => typeof value === 'boolean';

const oneOf = (...choices: string[]): Check => {
  return (value) => typeof value === 'string' && choices.includes(value);
};

const between = (min: number, max: number): Check => {
  return (value) => typeof value === 'number' && value >= min && value <= max;
};

const matches = (pattern: RegExp): Check => {
  return (value) => typeof value === 'string' && pattern.test(value);
};

const colour: Check = (value) => typeof value === 'string' && alphaOf(value) !== null;

type Checks = Record<string, Check>;

const APPEARANCE: Checks = {
  zoom: between(10, 400),
  colour,
  'font.family': matches(/^[\p{L}\p{N} '_-]{1,60}$/u),
  'font.weight': matches(/^[1-9]00$/),
  'font.style': oneOf('normal', 'italic', 'oblique'),
  'surface.custom': flag,
  'surface.background': oneOf('glass', 'solid', 'none'),
  'surface.colour': colour,
  'surface.opacity': between(0, 100),
  'surface.blur': between(0, 50),
  'surface.radius': between(0, 60),
  'surface.border': between(0, 10),
  'surface.borderColour': colour,
  'surface.shadow': oneOf('none', 'soft', 'strong'),
  'surface.padding': between(0, 80),
};

const SHOWN: Checks = { show: oneOf('page', 'button') };

const OWN: Record<string, Checks> = {
  time: {
    type: oneOf('digital', 'analogue', 'percentageComplete', 'verticalClock', 'world'),
    format: oneOf('twentyfourhour', 'twelvehour'),
    seconds: flag,
    zeroPadded: flag,
    secondHand: flag,
    marks: oneOf('none', 'hours', 'all'),
    round: flag,
    'analogue.round': flag,
    numbers: oneOf('none', 'numbers', 'roman'),
    hands: oneOf('classic', 'thin', 'bold'),
    worldLayout: oneOf('list', 'row'),
    'verticalColours.hour': colour,
    'verticalColours.minute': colour,
    'verticalColours.second': colour,
  },
  date: {
    type: oneOf('long', 'short', 'custom'),
    format: oneOf('DMY', 'MDY', 'YMD'),
    shortSeparator: oneOf('dash', 'dots', 'gaps', 'slashes'),
    dayOfWeek: flag,
    zeroPadded: flag,
    ordinal: flag,
  },
  weather: {
    type: oneOf('basic', 'standard', 'expanded', 'compact', 'sentence'),
    tempFormat: oneOf('celsius', 'fahrenheit', 'kelvin'),
    forecast: flag,
    'details.description': flag,
    'details.cloudiness': flag,
    'details.humidity': flag,
    'details.visibility': flag,
    'details.windSpeed': flag,
    'details.atmosphericPressure': flag,
  },
  quicklinks: {
    ...SHOWN,
    style: oneOf('card', 'icon', 'text_only', 'metro', 'tile', 'hexagon'),
    layout: oneOf('flex', 'grid', 'compact'),
    gridColumns: oneOf('auto', '2', '3', '4', '5', '6'),
  },
  quote: { authorDetails: flag },
  quoteInfo: { image: flag },
  search: { button: flag, voice: flag },
  todo: { ...SHOWN, hideCompleted: flag },
  notes: SHOWN,
  countdown: { style: oneOf('card', 'plain'), seconds: flag },
  news: { images: flag },
  group: {
    background: oneOf('glass', 'colour', 'none'),
    colour,
    direction: oneOf('column', 'row'),
  },
};

const checksFor = (type: string): Checks => {
  return { ...APPEARANCE, ...(Object.hasOwn(OWN, type) && OWN[type]) };
};

function drawnSettings(type: string, settings: Values = {}) {
  const kept: Values = {};

  for (const [path, check] of Object.entries(checksFor(type))) {
    const value = getPath(settings, path);

    if (check(value)) {
      setPath(kept, path, value);
    }
  }

  return Object.keys(kept).length ? kept : undefined;
}

const drawnMember = ({ type, width, height, settings }: GroupMember): GroupMember => {
  const kept = drawnSettings(type, settings);

  return {
    type,
    ...(width && { width }),
    ...(height && { height }),
    ...(kept && { settings: kept }),
  };
};

const drawnWidget = ({ place, items, ...widget }: SetupWidget): SetupWidget => ({
  ...drawnMember(widget),
  ...(place && { place }),
  ...(items && { items: items.map(drawnMember) }),
});

function drawnLook(look: Look) {
  const parts = Object.entries(look).filter(([part]) => part !== 'styles');

  return parts.length ? (Object.fromEntries(parts) as Look) : undefined;
}

export function pictureSetup({ v, name, look, widgets }: Setup): Setup {
  const kept = look && drawnLook(look);

  return {
    v,
    ...(name && { name }),
    ...(kept && { look: kept }),
    ...(widgets && { widgets: widgets.map(drawnWidget) }),
  };
}
