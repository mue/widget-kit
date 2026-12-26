![Make widgets without code. Weather, clock, to-do, notes, countdown and pomodoro widgets](.github/banner.webp)

<h1 align="center">Mue Widget Kit</h1>

<p align="center">The formats behind setups, share links and custom widgets, shared by every Mue product.</p>

<p align="center">
  <a href="https://muetab.com/docs/widgets/introduction">Making widgets</a> ·
  <a href="CHANGELOG.md">Changelog</a> ·
  <a href="https://discord.gg/zv8C9F8">Discord</a>
</p>

A widget or setup made in one place has to work and look the same everywhere, so everything that reads, checks or draws one lives here. Used by the [extension](https://github.com/mue/mue), [website](https://github.com/mue/website) and [marketplace](https://github.com/mue/marketplace).

**Want to make a widget?** Start with [making widgets](docs/introduction.md). You don't need to write code.

## Installing

```bash
bun add github:mue/widget-kit#v0.12.0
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

## Development

You need [Bun](https://bun.sh).

```bash
bun install
bun run check   # formatting, lint, types and tests
bun run build   # JSON Schema files and reference pages, after changing blocks, formatters or options
bun run live    # every example against the real services
```

## Releasing

Update `version` and `CHANGELOG.md`, merge, then push a matching `v*` tag. Each product updates by changing the tag it installs.

## Help and contributing

Ask questions and share ideas on [Discord](https://discord.gg/zv8C9F8). Found a bug? [Open an issue](https://github.com/mue/widget-kit/issues). For a security problem, follow our [security policy](https://github.com/mue/.github/blob/main/SECURITY.md) instead.

Pull requests are welcome. Read the [contributing guidelines](https://github.com/mue/.github/blob/main/CONTRIBUTING.md) and our [Code of Conduct](https://github.com/mue/.github/blob/main/CODE_OF_CONDUCT.md) first.

## License

[BSD-3-Clause](LICENSE) © The Mue Authors
