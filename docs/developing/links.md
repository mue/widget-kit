---
title: Share links
description: A whole setup in a short link, with nothing stored.
---

```ts
import { encodeSetup, pictureCode, readShare, ShareError, shareUrl } from '@mue/widget-kit/link';

const link = shareUrl(encodeSetup(setup), pictureCode(setup));

try {
  const { setup, dropped } = readShare(pasted, definitions);
} catch (error) {
  if (error instanceof ShareError) {
    show(error.code);
  }
}
```

`readShare` takes a share link, a demo or extension link, or a bare code, with stray spaces.

## The two parts of a link

```
https://share.muetab.com/?see=<picture>#<setup>
```

- After the `#` is the whole setup. Browsers never send that part, so it never reaches a server.
- `see` is optional and does reach muetab.com, which draws the picture shown when the link is posted in a chat. It holds only what the picture needs: the layout, the look, the kinds of widget and the name of the setup. Nothing people wrote or chose to include is in it, and neither is their CSS.

`pictureCode(setup)` makes that part from an allow list in `src/sketch/picture.ts`. It is an empty string when there is nothing to draw or it would be over 1,000 characters, and `shareUrl` then leaves it out. On a server, read it with `readPicture(code)`, which cleans it the same way again and throws a `ShareError`, because anyone can write a link.

When the picture and the setup are the same code, as when nothing personal is in it, `shareUrl(code, code)` writes it once: `https://share.muetab.com/?<setup>`. The server sees it, so only do this when there is nothing private in the setup. Versions of Mue from before 0.15.1 of this package can’t read such a link when it is pasted, but opening it in a browser works.

Links without `see`, and versions of Mue from before it, work as they always did. A link that lost its `#` part still opens as a layout.

## How a code is made

A code is one version character, then the setup as JSON, squeezed with a dictionary of common pieces and written as base64url. A typical setup is 50 to 230 characters and one widget is 13 to 50.

Short keys and numbered lists were tried too. With a good dictionary they saved almost nothing, and they would have been one more table to keep forever.

## Rules for changes

- Never edit `src/link/dictionary-1.ts` or anything in `test/fixtures/golden-codes.ts`. Links people have sent depend on them.
- For a better dictionary, add `dictionary-2.ts`, a new entry in `versions.ts` and new golden codes.
- The order of a widget's parts in `compact.ts` matches the dictionary. Changing it makes codes longer, but old ones still open.

## Errors

`error.code` is `empty`, `not-a-link`, `too-long`, `too-big`, `newer` or `broken`. `error.message` is a plain English sentence.
