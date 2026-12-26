import { isObject } from '#kit/shared/values';
import type { Fields } from '#kit/recipe/fields';
import { RECIPE_LIMITS } from '#kit/recipe/limits';
import { checkDataAddress, checkPrivateAddress, isImageSite } from './address';
import { checkFields } from './field';
import { isKey, KEY_RULE } from './options';
import type { Scope } from './scope';
import { quote } from './suggest';
import { checkTemplate } from './template';

export const SOURCE_FIELDS: Fields = {
  url: {
    kind: 'text',
    max: RECIPE_LIMITS.template,
    required: true,
    summary: 'The address that gives the data.',
  },
  every: {
    kind: 'number',
    min: RECIPE_LIMITS.minutesMin,
    max: RECIPE_LIMITS.minutesMax,
    fallback: RECIPE_LIMITS.minutesDefault,
    summary: 'How many minutes to keep the data before asking again.',
  },
};

function checkSource(value: unknown, path: string, scope: Scope) {
  if (!isObject(value)) {
    scope.report.error(path, 'This should be { "url": "https://…", "every": 60 }.');
    return;
  }

  checkFields(value, SOURCE_FIELDS, path, scope, 'Data');

  if (typeof value.url === 'string') {
    const parts = checkTemplate(value.url, `${path}.url`, scope);

    if (parts && checkPrivateAddress(parts, `${path}.url`, scope)) {
      checkDataAddress(parts, `${path}.url`, scope);
    }
  }
}

export function checkData(value: unknown, scope: Scope) {
  if (value === undefined) {
    return;
  }

  if (!isObject(value)) {
    scope.report.error(
      'data',
      'This should be names and addresses, such as { "price": { "url": "https://…" } }.',
    );
    return;
  }

  const entries = Object.entries(value);

  if (entries.length > RECIPE_LIMITS.sources) {
    scope.report.error('data', `A widget can use ${RECIPE_LIMITS.sources} addresses at most.`);
    return;
  }

  for (const [name, source] of entries) {
    if (!isKey(name)) {
      scope.report.error('data', `The name ${quote(name)} should be made of ${KEY_RULE}.`);
    }

    checkSource(source, `data.${name.slice(0, 60)}`, scope);
  }
}

export function checkImages(value: unknown, { report }: Scope) {
  if (value === undefined) {
    return;
  }

  if (!Array.isArray(value) || value.length > RECIPE_LIMITS.imageSites) {
    report.error('images', `This should be a list of up to ${RECIPE_LIMITS.imageSites} sites.`);
    return;
  }

  value.forEach((site: unknown, index) => {
    if (typeof site !== 'string' || !isImageSite(site)) {
      report.error(
        `images[${index}]`,
        'This should be the name of a public site, such as "images.example.com", without https.',
      );
    }
  });
}
