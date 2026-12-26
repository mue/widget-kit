export type Operand = { path: string[] } | { literal: string | number };
export type Step = { name: string; args: Operand[] };
export type Expression = { source: Operand; steps: Step[]; text: string };
export type Part = string | Expression;

export const SOURCES = ['options', 'data', 'now', 'item', 'saved'];

export class TemplateError extends Error {}

export const isPath = (operand: Operand): operand is { path: string[] } => 'path' in operand;

const NUMBER = /^-?\d+(\.\d+)?$/;

type Token = { quoted: boolean; text: string } | '|' | ':';

function readQuoted(text: string, start: number) {
  let value = '';

  for (let index = start; index < text.length; index += 1) {
    if (text[index] !== "'") {
      value += text[index];
    } else if (text[index + 1] === "'") {
      value += "'";
      index += 1;
    } else {
      return { value, end: index + 1 };
    }
  }

  throw new TemplateError("a ' was opened but not closed");
}

function readPlaceholder(text: string, start: number) {
  const tokens: Token[] = [];
  let index = start;

  while (index < text.length) {
    const character = text[index]!;

    if (character === '}') {
      return { tokens, end: index + 1 };
    }

    if (character === "'") {
      const { value, end } = readQuoted(text, index + 1);

      tokens.push({ quoted: true, text: value });
      index = end;
    } else if (character === '|' || character === ':') {
      tokens.push(character);
      index += 1;
    } else if (character === '{') {
      throw new TemplateError('there is a { inside another {');
    } else {
      const word = /^[^|:'{}]+/.exec(text.slice(index))![0];

      if (word.trim()) {
        tokens.push({ quoted: false, text: word.trim() });
      }

      index += word.length;
    }
  }

  throw new TemplateError('a { was opened but not closed');
}

function toOperand({ quoted, text }: { quoted: boolean; text: string }): Operand {
  if (quoted) {
    return { literal: text };
  }

  if (NUMBER.test(text)) {
    return { literal: Number(text) };
  }

  const path = text.split('.');
  const isWhole = text === 'now' || text === 'item';

  return isWhole || (path.length > 1 && SOURCES.includes(path[0]!)) ? { path } : { literal: text };
}

function splitAt(tokens: Token[], separator: '|' | ':') {
  const groups: Token[][] = [[]];

  for (const token of tokens) {
    if (token === separator) {
      groups.push([]);
    } else {
      groups.at(-1)!.push(token);
    }
  }

  return groups;
}

function onlyWord(tokens: Token[], expected: string) {
  const [token] = tokens;

  if (tokens.length !== 1 || typeof token !== 'object') {
    throw new TemplateError(`expected ${expected}`);
  }

  return token;
}

function toStep(tokens: Token[]): Step {
  const [name = [], ...args] = splitAt(tokens, ':');

  return {
    name: onlyWord(name, 'the name of a formatter after |').text,
    args: args.map((arg) => toOperand(onlyWord(arg, 'a value after :'))),
  };
}

function toExpression(tokens: Token[], text: string): Expression {
  const [first = [], ...steps] = splitAt(tokens, '|');
  const word = onlyWord(first, 'something like options.name between { and }');
  const source = toOperand(word);

  if (!word.quoted && 'literal' in source && typeof source.literal === 'string') {
    throw new TemplateError(
      `“${word.text}” is not a value. Start with options., data., item. or now`,
    );
  }

  return { source, steps: steps.map(toStep), text };
}

export function parseTemplate(template: string): Part[] {
  const parts: Part[] = [];
  let plain = '';
  let index = 0;

  while (index < template.length) {
    const character = template[index]!;

    if ((character === '{' || character === '}') && template[index + 1] === character) {
      plain += character;
      index += 2;
    } else if (character === '{') {
      const { tokens, end } = readPlaceholder(template, index + 1);

      if (plain) {
        parts.push(plain);
        plain = '';
      }

      parts.push(toExpression(tokens, template.slice(index, end)));
      index = end;
    } else if (character === '}') {
      throw new TemplateError('there is a } without a { before it');
    } else {
      plain += character;
      index += 1;
    }
  }

  return plain ? [...parts, plain] : parts;
}

export const expressionsIn = (parts: Part[]) => {
  return parts.filter((part): part is Expression => typeof part !== 'string');
};

export function usesSaved(parts: Part[], itemIsSaved = false) {
  return expressionsIn(parts).some(({ source, steps }) => {
    return [source, ...steps.flatMap(({ args }) => args)].some((operand) => {
      const [name] = isPath(operand) ? operand.path : [];

      return name === 'saved' || (name === 'item' && itemIsSaved);
    });
  });
}
