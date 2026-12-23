import { writeFile } from 'node:fs/promises';

import { referencePages } from './reference';

for (const [path, build] of Object.entries(referencePages)) {
  await writeFile(path, build());
}
