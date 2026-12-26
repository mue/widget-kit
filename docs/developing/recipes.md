---
title: Showing recipes
description: Check, fetch and draw a custom widget.
---

```ts
import { buildRequests, checkRecipe, evaluateRecipe, loadData } from '@mue/widget-kit/recipe';

const { recipe, problems } = checkRecipe(untrusted);

const requests = buildRequests(recipe, { options, now, timeZone });
const price = await loadData(requests[0].url, { signal });

const { card, view } = evaluateRecipe(recipe, {
  options,
  data: { price },
  now,
  language,
  timeZone,
});
```

- Check a recipe every time before using it. `recipe` is `null` when there is an error. Warnings are for creators.
- A request is `{ name, url, every }`, with `every` in milliseconds. Keep answers by `url`. If an option is empty it is `{ name, missing }`, and there is nothing to fetch.
- `loadData` sends no cookies or referrer, follows no redirects and keeps to the time and size limits. It throws a `LoadError` with a `code`.
- `view` is a tree of plain blocks with every value filled in, or `null` when there is nothing to show. The `Drawn` type lists them. A renderer only draws them and never sees a `{…}`.
- `usesClock(recipe)` says whether to draw again each minute.
- `sitesOf(recipe)` lists every site it contacts. `newSites(before, after)` lists what an update adds.

## Add a block, formatter or option type

Add one file in `src/recipe/blocks`, `formatters` or `options`, in the folder of its kind, and list it in `index.ts` there. The checks, the JSON Schema and the reference pages all come from it. Then run `bun run build`.

A new block also needs drawing in the extension and on the website. Older versions show nothing in its place.
