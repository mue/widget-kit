# Changelog

This project follows [semantic versioning](https://semver.org). Before 1.0, a minor version may include breaking changes, and they are listed here. Share links made by any version keep working.

## 0.7.0

- Sketches know the `quoteInfo` widget, the author of a quote. The setups page explains how old and new setups say where the author goes. Links and setups made before still mean the same.

## 0.6.0

- `publicSiteOf` in `/setup` gives the site of a web address, or nothing when it is local or private.

## 0.5.1

- `withoutHeading` also finds the heading inside a list that shows one thing.

## 0.5.0

- `withoutHeading` in `/recipe` leaves out a first label that says the same as the card’s title.
- The testing page describes the screens in Mue: **Sideload**, the preview, and adding a changed file again.

## 0.4.0

- `kindOf` in `/setup` tells a shared page from a shared widget.

## 0.3.0

- `/view` draws a custom widget. `WidgetView` takes the `view` that `evaluateRecipe` gives and draws it in the colours around it, on a card or straight on a photo.
- `WidgetIcon` in `/view` draws any icon a recipe can name.
- `theme.css` lets Tailwind find the classes it uses.

`/view` needs `lucide-react`, which is optional for everything else.

## 0.2.0

Renamed from `@mue/widgets` to `@mue/widget-kit`. Nothing else changed.

## 0.1.0

First release.

- Setups: one format for presets, share links and ready-made widgets, without personal data.
- Share links: a whole setup in a short link.
- Recipes: custom widgets without code, with 14 blocks, 36 formatters and 6 kinds of option.
- JSON Schema for recipes and marketplace widgets.
- Sketches of a setup.
- 15 custom and 5 ready-made widgets as examples.
