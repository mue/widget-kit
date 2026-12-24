export const STYLES_LIMITS = { text: 6000, rules: 80, selectors: 12, number: 400, large: 20 };

const PROPERTIES = new Set([
  'accent-color',
  'align-content',
  'align-items',
  'align-self',
  'aspect-ratio',
  'backdrop-filter',
  'background',
  'background-blend-mode',
  'background-clip',
  'background-color',
  'background-image',
  'background-position',
  'background-repeat',
  'background-size',
  'box-shadow',
  'clip-path',
  'color',
  'column-gap',
  'display',
  'fill',
  'filter',
  'flex-direction',
  'flex-wrap',
  'font',
  'font-family',
  'font-feature-settings',
  'font-size',
  'font-style',
  'font-variant',
  'font-variant-numeric',
  'font-weight',
  'gap',
  'grid-template-columns',
  'height',
  'justify-content',
  'justify-items',
  'letter-spacing',
  'line-height',
  'max-height',
  'max-width',
  'min-height',
  'min-width',
  'mix-blend-mode',
  'opacity',
  'order',
  'row-gap',
  'stroke',
  'stroke-width',
  'text-align',
  'text-decoration',
  'text-shadow',
  'text-transform',
  'text-wrap',
  'transition',
  'width',
  'word-spacing',
  '-webkit-text-stroke',
]);

const FAMILIES = /^(border|padding|outline)(-[a-z]+)*$/;
const VARIABLES = /^--glass(-[a-z]+)*$/;

const FUNCTIONS = new Set([
  'blur',
  'brightness',
  'circle',
  'color-mix',
  'conic-gradient',
  'contrast',
  'cubic-bezier',
  'drop-shadow',
  'ellipse',
  'grayscale',
  'hsl',
  'hsla',
  'hue-rotate',
  'inset',
  'invert',
  'linear-gradient',
  'minmax',
  'oklch',
  'opacity',
  'polygon',
  'radial-gradient',
  'repeat',
  'repeating-linear-gradient',
  'rgb',
  'rgba',
  'saturate',
  'sepia',
  'var',
]);

const VALUE = /^[\w\s#.,%()+/!'"-]{1,400}$/;
const LARGE_UNITS = /^(r?em|ch|ex|lh|rlh|cap|ic|in|cm|pc)$/i;

const SELECTOR =
  /^\[data-widget-type=(["']?)([a-z]+)\1\](?:[ >]*(?:\[data-part=(["']?)[a-z-]+\3\]|\.[a-z][\w-]*|::?(?:hover|focus-within|focus-visible|first-child|last-child|nth-child\(\w+\)|placeholder|first-letter)))*$/i;

const LEFT_ALONE = ['settingsbutton', 'group', 'embed'];

const isSmall = (value: string) => {
  const weights = value.matchAll(/(?<![\w#.])[-+]?(\d*\.?\d+(?:e[-+]?\d+)?)([a-z%]*)/gi);

  return [...weights].every(([, digits, unit = '']) => {
    const most = LARGE_UNITS.test(unit) ? STYLES_LIMITS.large : STYLES_LIMITS.number;
    const isTime = /^m?s$/i.test(unit);

    return Number(digits) <= (isTime ? 5000 : most);
  });
};

function isSafeValue(property: string, value: string) {
  if (!VALUE.test(value) || /\/\*|--(?!glass)/.test(value)) {
    return false;
  }

  const functions = [...value.matchAll(/([\w-]*)\(/g)].map(([, name = '']) => name.toLowerCase());

  if (functions.some((name) => !FUNCTIONS.has(name))) {
    return false;
  }

  return property.startsWith('font') ? isSmall(value.replace(/\b[1-9]00\b/g, '')) : isSmall(value);
}

const isSafeProperty = (property: string) => {
  return PROPERTIES.has(property) || FAMILIES.test(property) || VARIABLES.test(property);
};

function readSelector(selector: string) {
  const match = SELECTOR.exec(selector);

  return match && !LEFT_ALONE.includes(match[2]!.toLowerCase()) ? selector : null;
}

const shortened = (text: string) => text.replace(/\s+/g, ' ').trim();

function readDeclaration(text: string) {
  const colon = text.indexOf(':');
  const property = text.slice(0, colon).trim().toLowerCase();
  const value = shortened(text.slice(colon + 1));

  return colon > 0 && isSafeProperty(property) && isSafeValue(property, value)
    ? `${property}: ${value};`
    : null;
}

export type CleanStyles = { styles: string; dropped: string[] };

const RULE = /([^{}]*)\{([^{}]*)\}/y;

export function cleanStyles(given: unknown): CleanStyles {
  const dropped: string[] = [];
  const rules: string[] = [];

  if (typeof given !== 'string' || given.length > STYLES_LIMITS.text || /[\\<@]/.test(given)) {
    return { styles: '', dropped: ['styles'] };
  }

  const text = given.replace(/\/\*[\s\S]*?\*\//g, ' ');

  RULE.lastIndex = 0;

  let end = 0;

  for (let rule = RULE.exec(text); rule; rule = RULE.exec(text)) {
    const [, before = '', body = ''] = rule;
    const selectors = before.split(',').map(shortened);
    const kept = selectors.filter((selector) => readSelector(selector));

    end = RULE.lastIndex;
    dropped.push(...selectors.filter((selector) => !kept.includes(selector)));

    const declarations = body.split(';').filter((line) => line.trim());
    const safe = declarations.map(readDeclaration);

    dropped.push(...declarations.filter((_, index) => !safe[index]).map(shortened));

    const lines = safe.filter((line) => line !== null);

    if (rules.length >= STYLES_LIMITS.rules || kept.length > STYLES_LIMITS.selectors) {
      dropped.push(shortened(before));
    } else if (kept.length && lines.length) {
      rules.push(`${kept.join(', ')} { ${lines.join(' ')} }`);
    }
  }

  if (text.slice(end).trim()) {
    dropped.push(shortened(text.slice(end)).slice(0, 100));
  }

  return { styles: rules.join('\n'), dropped };
}
