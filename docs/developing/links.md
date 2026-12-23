---
title: Share links
description: A whole setup in a short link, with nothing stored.
---

```ts
import { encodeSetup, readShare, ShareError, shareUrl } from '@mue/widget-kit/link';

const link = shareUrl(encodeSetup(setup));

try {
  const { setup, dropped } = readShare(pasted, definitions);
} catch (error) {
  if (error instanceof ShareError) {
    show(error.code);
  }
}
```

`readShare` takes a share link, a demo or extension link, or a bare code, with stray spaces. The code goes after the `#`, so it never reaches a server.

## How a code is made

A code is one version character, then the setup as JSON, squeezed with a dictionary of common pieces and written as base64url. A typical setup is 50 to 230 characters and one widget is 13 to 50.

Short keys and numbered lists were tried too. With a good dictionary they saved almost nothing, and they would have been one more table to keep forever.

## Rules for changes

- Never edit `src/link/dictionary-1.ts` or anything in `test/fixtures/golden-codes.ts`. Links people have sent depend on them.
- For a better dictionary, add `dictionary-2.ts`, a new entry in `versions.ts` and new golden codes.
- The order of a widget's parts in `compact.ts` matches the dictionary. Changing it makes codes longer, but old ones still open.

## Errors

`error.code` is `empty`, `not-a-link`, `too-long`, `too-big`, `newer` or `broken`. `error.message` is a plain English sentence.
