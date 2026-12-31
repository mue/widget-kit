export type Channels = number[];

export const BLACK = [0, 0, 0];
export const WHITE = [255, 255, 255];

const HEX = /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;
const NUMBERS = /^rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})(?:[\s,/]+([\d.]+)(%?))?\s*\)$/i;

const long = (hex: string) => (hex.length < 6 ? hex.slice(1).replace(/./g, '$&$&') : hex.slice(1));

export function channelsOf(colour: string): Channels {
  if (HEX.test(colour)) {
    return [0, 2, 4].map((start) => parseInt(long(colour).slice(start, start + 2), 16));
  }

  const found = NUMBERS.exec(colour);

  return found ? found.slice(1, 4).map((part) => Math.min(255, Number(part))) : BLACK;
}

export function alphaOf(colour: string): number | null {
  if (HEX.test(colour)) {
    const alpha = long(colour).slice(6);

    return alpha ? parseInt(alpha, 16) / 255 : 1;
  }

  const found = NUMBERS.exec(colour);

  if (!found) {
    return null;
  }

  const [alpha = '1', percent] = found.slice(4);
  const amount = Number(alpha) / (percent ? 100 : 1);

  return Number.isFinite(amount) ? Math.min(1, amount) : null;
}

export function fade(colour: string, percent: number) {
  if (colour.startsWith('var(')) {
    return `color-mix(in srgb, ${colour} ${percent}%, transparent)`;
  }

  const alpha = ((alphaOf(colour) ?? 0) * percent) / 100;

  return `rgba(${channelsOf(colour).join(', ')}, ${Math.round(alpha * 1000) / 1000})`;
}

const luminance = (channels: Channels) => {
  const [red = 0, green = 0, blue = 0] = channels.map((channel) => {
    const part = channel / 255;

    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

export const contrast = (one: Channels, other: Channels) => {
  const [low = 0, high = 0] = [luminance(one), luminance(other)].toSorted((a, b) => a - b);

  return (high + 0.05) / (low + 0.05);
};

export const readable = (channels: Channels) => {
  return contrast(channels, BLACK) >= contrast(channels, WHITE) ? '#000000' : '#ffffff';
};

export const readableOn = (colour: string) => readable(channelsOf(colour));

export const mix = (one: Channels, other: Channels, percent: number) => {
  return one.map((channel, index) => {
    return Math.round(channel + (other[index]! - channel) * (percent / 100));
  });
};

export function visibleOn(colour: Channels, behind: Channels, wanted: number) {
  const end = readable(behind) === '#000000' ? BLACK : WHITE;
  let result = colour;

  for (let step = 1; step <= 50 && contrast(result, behind) < wanted; step += 1) {
    result = mix(colour, end, step * 2);
  }

  return result;
}

export const rgb = (channels: Channels) => `rgb(${channels.join(', ')})`;

export const isHex = (value: unknown): value is string => {
  return typeof value === 'string' && /^#[\da-f]{6}$/i.test(value);
};
