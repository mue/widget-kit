# Mue Widget Kit

The formats behind Mue's setups, share links and custom widgets, used by the [extension](https://github.com/mue/mue), [website](https://github.com/mue/website) and [marketplace](https://github.com/mue/marketplace).

**Want to make a widget?** Start with [making widgets](docs/introduction.md). You don't need to write code.

## Using the package

```bash
bun add github:mue/widget-kit#v0.2.0
```

| Entry                         | What it does                                                                |
| ----------------------------- | --------------------------------------------------------------------------- |
| `@mue/widget-kit/setup`       | [Writes and reads setups](docs/developing/setups.md), without personal data |
| `@mue/widget-kit/link`        | [Turns a setup into a short link](docs/developing/links.md) and back        |
| `@mue/widget-kit/recipe`      | [Checks, fetches and works out custom widgets](docs/developing/recipes.md)  |
| `@mue/widget-kit/item`        | Checks a marketplace widget with `checkWidgetItem`                          |
| `@mue/widget-kit/schema`      | JSON Schema for both, also as files in `@mue/widget-kit/schema/`            |
| `@mue/widget-kit/sketch`      | [Turns a setup into boxes](docs/developing/sketches.md)                     |
| `@mue/widget-kit/sketch-view` | Draws those boxes with React                                                |

The package ships its source. In Next.js, add `transpilePackages: ['@mue/widget-kit']`. Only `sketch-view` needs React. Nothing touches the page, the network or Node when it is imported.

## Developing

```bash
bun install
bun run check   # formatting, lint, types and tests
bun run build   # JSON Schema files and reference pages, after changing blocks, formatters or options
bun run live    # every example against the real services
```

To release, update `version` and `CHANGELOG.md`, merge, then push a matching `v*` tag. Each product updates by changing the tag it installs.
