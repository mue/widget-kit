const SCRIPT_ADDRESS = /^(javascript:|vbscript:|data:([\w.+-]+\/|[,;])|file:\/|blob:|filesystem:)/i;
const STYLE_ESCAPE = /[;{}<>\\]|(url|image|image-set|expression|element|src)\s*\(/i;

const withoutGaps = (text: string) => text.replace(/[^!-~]/g, '');

export const isScriptAddress = (text: string) => SCRIPT_ADDRESS.test(withoutGaps(text));

export const isSafeStyle = (text: string) => !STYLE_ESCAPE.test(text);

const COLOUR =
  /^(#[\da-f]{3,8}|[a-z]{3,24}|(rgb|hsl)a?\([\d\s.,%/-]+\)|(linear|radial|conic)-gradient\([\w\s#.,%()/-]+\))$/i;

export const isColour = (text: string) => {
  return text.length <= 500 && COLOUR.test(text) && isSafeStyle(text);
};
