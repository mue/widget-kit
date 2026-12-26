import { fixedHostOf, isPlainAddress } from '#kit/recipe/addresses/address';
import { publicHostOf } from '#kit/recipe/addresses/hosts';
import {
  expressionsIn,
  isPath,
  usesSaved,
  type Expression,
  type Part,
} from '#kit/recipe/template/template';
import type { Scope } from './scope';
import { quote } from './suggest';

function explainHost(parts: Part[]) {
  const [start = ''] = parts;

  if (typeof start !== 'string' || !/^https:\/\//i.test(start)) {
    return 'It must start with https:// and the name of the site.';
  }

  const site = start.slice(8).split(/[/?#]/)[0]!;

  if (parts.length > 1 && !/^https:\/\/[^/?#]*[/?]/i.test(start)) {
    return 'The name of the site can’t come from an option. Only what follows it can.';
  }

  if (site.includes('@')) {
    return 'It can’t hold a name or password.';
  }

  if (site.includes(':')) {
    return 'It can’t have a port number.';
  }

  if (site !== site.toLowerCase()) {
    return `Write the name of the site in small letters: ${quote(site.toLowerCase())}.`;
  }

  return `${quote(site)} is not a public site. Private, local and number addresses are not allowed.`;
}

export function checkFixedAddress(parts: Part[], path: string, { report }: Scope) {
  if (!fixedHostOf(parts)) {
    report.error(path, explainHost(parts));
    return;
  }

  if (!isPlainAddress(parts)) {
    report.error(
      path,
      'It can’t hold spaces, # or accents. Use the address as a browser shows it.',
    );
  }
}

const QUICK_PARTS = ['hour', 'minute', 'second', 'time'];

const isSteady = ({ source, steps }: Expression) => {
  const last = steps.at(-1);
  const detail = last?.args[0];
  const isQuick = detail && !isPath(detail) && QUICK_PARTS.includes(String(detail.literal));

  return !isPath(source) || source.path[0] !== 'now' || (last?.name === 'part' && !isQuick);
};

export function checkDataAddress(parts: Part[], path: string, scope: Scope) {
  checkFixedAddress(parts, path, scope);

  for (const expression of expressionsIn(parts)) {
    const operands = [expression.source, ...expression.steps.flatMap(({ args }) => args)];
    const isAllowed = operands.every((operand) => !isPath(operand) || operand.path[0] !== 'data');

    if (!isAllowed) {
      scope.report.error(
        path,
        'An address can’t use data. from another site. Use options. or now.',
      );
    }

    if (!isSteady(expression)) {
      scope.report.error(
        path,
        'now changes all the time, so end it with a part, such as {now | part:date}.',
      );
    }
  }
}

export function checkImageAddress(parts: Part[], path: string, scope: Scope) {
  const host = fixedHostOf(parts);

  if (!host && !scope.sites.length) {
    scope.report.error(
      path,
      'This picture comes from the data, so add its site to images, such as "images": ["images.example.com"].',
    );
  }
}

export function checkPrivateAddress(parts: Part[], path: string, { report, itemIsSaved }: Scope) {
  const isPrivate = usesSaved(parts, itemIsSaved);

  if (isPrivate) {
    report.error(path, 'An address can’t use what people saved, so that it never leaves Mue.');
  }

  return !isPrivate;
}

export const isImageSite = (site: string) => publicHostOf(`https://${site}/`) === site;
