# Changelog

This project follows [semantic versioning](https://semver.org). Some versions may contain breaking changes, so look carefully!

Share links made by any version continue to work.

## 0.15.1

- A share link holds its code once when the whole setup can be seen by the server: `shareUrl(code, code)` gives `https://share.muetab.com/?code`, about half as long.

## 0.15.0

- A setup’s look now keeps more of how a page looks: `themeWidgets`, `widgetSize`, `photoInfo` (the look of the photo information), and the background’s `movingSpeed`, `fit`, `photoMap` and `mapCrosshair`. Before, these were left out without a word.
- `SetupSketch` now draws real looking widgets with sample content, instead of plain boxes, and follows the theme, palette, accent, font, text colour, surface and settings of the setup. A surface without a background has no box. Shared widgets are drawn close up.
- Added `drawSetup` to `/sketch-view`, which draws the same picture for image makers such as Satori, and `backdropOf`, `textureOf`, `screenFor`, `isCloseUp` and `pictureSetup` to `/sketch`.
- A share link can now have a small part for its picture, so it can be shown in chats: `shareUrl(code, pictureCode(setup))`. It holds only the layout, look, kinds of widget and name. `readPicture` reads it. Older versions of Mue open these links too.

## 0.14.0

- `describeDrop` in `/setup` now says in words why something was left out, so every product gives the same reasons.
- Source code is now organised by subject, with its files importing each other through `#kit/…` in `package.json`.

## 0.13.0

- A setup’s background can now have a `textureSize`, from 50 to 300, which makes its texture finer or coarser.

## 0.12.0

- Added the `squares` block: a chart of small squares shaded by a number, one for each day, such as a year of contributions. It takes a list of numbers, or a list of days with the `ticked` ones. `start` lines up the weeks, and `alt` says what it shows. Versions of Mue from before show nothing in its place.
- `WidgetView` now draws it as one picture with its label. When there isn’t room for a year it shows the latest nine or six months.
- Added example for GitHub contributions.

## 0.11.0

- A look’s `theme` can now be `custom`, with a `palette` of its own colours for windows and cards.

## 0.10.0

- Added `SetupSketch` which draws the widgets in the colours of the look (the `surface`, `widgetColour` and `accent`).
- A look without widgets is now drawn with a few sample widgets, instead of an empty page.

## 0.9.0

- A setup’s look can now have an `accent`, such as `#5a4fcf`, and a `widgetColour`.

## 0.8.0

- Recipes can now remember things with `saved`, `readSaved` and `saveValue`.
- `list` is a new type of option, for several things people write themselves. An option value can now be a list of text.
- `random`, `days`, `streak` and `has` are new formatters. `part` also gives the minute, second and time, and `date` has `weekday-short`.
- A list can now go `across`.
- Added the `usesSeconds` option in `/recipe` which says that a recipe should be drawn every second.
- Setup backgrounds can have now a `texture` and can be `moving`.
- Setup looks can now have a `surface`, the background of every widget, and `styles`, a small and safe part of CSS. `cleanStyles` in `/setup` gives the safe part and what it left out.

## 0.7.0

- Sketches now know the `quoteInfo` widget, the author of a quote.
- The setups page explains how old and new setups say where the author goes. Links and setups made before still mean the same.

## 0.6.0

- `publicSiteOf` in `/setup` now gives the site of a web address.

## 0.5.1

- `withoutHeading` now additionally finds the heading inside a list that shows one thing.

## 0.5.0

- Added `withoutHeading` to `/recipe`, which leaves out a first label that says the same as the card’s title.
- The testing page now describes the screens in Mue: **Sideload**, the preview, and adding a changed file again.

## 0.4.0

- Added `kindOf` to `/setup`, which tells a shared page from a shared widget.

## 0.3.0

- Added `/view`, which draws a custom widget. `WidgetView` takes the `view` that `evaluateRecipe` gives and draws it in the colours around it, on a card or straight on a photo.
- Added `WidgetIcon` to `/view`, which draws any icon a recipe can name.
- `theme.css` now lets Tailwind find the classes it uses.

`/view` needs `lucide-react`, which is optional for everything else.

## 0.2.0

Renamed from `@mue/widgets` to `@mue/widget-kit`.

## 0.1.0

Initial release, including:

- Setups, which contain one format for presets, share links and ready-made widgets, without personal data.
- Share links
- Recipes, which are custom widgets without code. Starting with 14 blocks, 36 formatters and 6 kinds of options.
- JSON Schema for recipes and marketplace widgets.
- Sketches of a setup.
- 15 custom and 5 ready-made widgets as examples.
