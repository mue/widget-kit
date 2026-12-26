# Mue Widget Kit

The setup, share link and recipe formats, installed from a git tag by the Mue extension, website and marketplace. `bun run check` is the check to run before calling work done.

- Source ships as it is: there is no build step for users. `bun run build` only writes `schema/` and the reference pages (`docs/blocks.md`, `docs/formatters.md`, `docs/options.md`). Don't edit those by hand.
- Nothing in `src/` may use the DOM, React, Node or the network at import time. Only `sketch-view.tsx` uses React.
- Never import the extension's settings. It passes its widget definitions in.
- Links people have sent must open for ever. Never edit a released dictionary (`src/link/dictionary-*.ts`) or a golden code (`test/fixtures/golden-codes.ts`). Add a new version instead.
- Private settings must never come out of `createSetup`, whatever is asked for. A setting without a sharing class is private.
- Treat every setup, link, recipe and answer from a site as hostile. Readers never throw anything untyped, and every loop and depth has a limit in a `limits.ts`.
- A recipe never holds code. No `eval`, no `Function`, no HTML. Addresses are https to public sites, and an option can't change the site.
- `src/recipe` is grouped by subject: `check`, `template`, `addresses`, `dates`, `draw`, `options`, and `blocks` and `formatters` with a folder for each kind. `test/` has the same folders as `src/`.
- Import from another folder with `#kit/…`, and from the same one with `./`. Never use `@/`: the source ships as it is, and every product has its own `@/`. A new `.tsx` file outside `src/view` needs a line in `imports` in `package.json`.
- A new block, formatter or option type is one file in the folder of its kind, listed in `index.ts`. Its fields drive the checks, the JSON Schema and the docs.
- Messages from the checks are for people who don't code: say where, what was expected and how to write it.
- Examples in `examples/custom` need a saved answer in `examples/responses`, and must pass `bun run live`. Only use services that work without a key, allow extensions to read them, and allow this use. Send no personal details.
- Docs are for people who don't code, except `docs/developing`. Plain British English, short sentences, no em dashes. Each page has a line in `llms.txt`. Update them, and `CHANGELOG.md`, with the code.
- No code comments. Conventional commits.
