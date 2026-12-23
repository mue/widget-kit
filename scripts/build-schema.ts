import { writeFile } from 'node:fs/promises';

import { recipeSchema, widgetItemSchema } from '../src/schema';

const schemas = { recipe: recipeSchema(), widget: widgetItemSchema() };

for (const [name, schema] of Object.entries(schemas)) {
  await writeFile(`schema/${name}.json`, `${JSON.stringify(schema, null, 2)}\n`);
}
