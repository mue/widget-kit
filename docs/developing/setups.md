---
title: Setups
description: Looks and layout in one small format, without anything personal.
---

A setup is how a page looks and where its widgets are. Presets, share links and ready-made widgets all use it.

```json
{
  "v": 1,
  "name": "Study corner",
  "look": { "theme": "dark", "background": { "blur": 5 } },
  "packs": ["8d3f0a91c2b7"],
  "controls": { "photo": ["bottom-left", 16, 16] },
  "widgets": [
    { "type": "time", "place": "center", "settings": { "zoom": 150 } },
    {
      "type": "group",
      "place": ["right", 24, 0],
      "items": [{ "type": "todo" }, { "type": "notes" }]
    }
  ]
}
```

A place is a column (`left`, `center`, `right`) or a corner or edge with two distances measured inwards. `controls` holds the place of things that are not widgets, such as the photo information. Without a place, a widget goes in the `center` column.

## The look

`look` holds the theme, the font, the background of the page and these:

- `theme` is `auto`, `light`, `dark` or `custom`. With `custom`, `palette` has a `background`, a `text` and an `accent`, such as `#1a1b26`, and Mue makes the colours of its windows and cards from them. Leave `text` out to have it chosen.
- `accent` is the colour of switches, buttons and ticks, such as `#5a4fcf`. `widgetColour` is the text colour of widgets without their own.
- `surface` is the background behind every widget: `background` (`glass`, `solid` or `none`), `colour`, `opacity`, `blur`, `radius`, `border`, `borderColour`, `shadow` and `padding`.
- `background.texture` is `dots`, `grid`, `lines`, `grain` or `vignette`, with `textureAmount` (its strength) from 0 to 100 and `textureSize` from 50 to 300. The size does nothing to `vignette`. `background.moving` makes a gradient drift.
- `themeWidgets` is whether the theme colours the widgets too. `widgetSize` makes every widget bigger or smaller, from 50 to 200.
- `background.movingSpeed` is `slow`, `medium` or `fast`, and `background.fit` is `fill` or `fit`. `background.photoMap` and `background.mapCrosshair` are about the map on a photo.
- `photoInfo` is the look of the photo information: `zoom`, `layout` (`card`, `compact` or `text`), `title`, `colour`, `font` and `surface`, which needs `custom` to be `true`.
- `styles` is CSS for the widgets.

```json
{
  "v": 1,
  "look": {
    "surface": { "background": "solid", "colour": "#fdf6ec", "radius": 32 },
    "styles": "[data-widget-type=\"time\"] { color: #20352a; }"
  }
}
```

Only a small and safe part of CSS is kept. Every selector starts with `[data-widget-type="…"]`, so styles can't touch the page, the settings button, groups or embeds. Nothing can load an address, move a widget over another one or hide it. `cleanStyles(css)` gives the safe part as `styles` and what it left out as `dropped`. `readSetup` uses it, and so should anything that puts styles on a page.

## Describe the widgets

The package doesn't know the extension's settings. Pass them in.

```ts
import type { Definitions } from '@mue/widget-kit/setup';

const definitions: Definitions = {
  look: { theme: 'auto', background: { blur: 0 } },
  controls: { photo: ['bottom-left', 16, 16] },
  widgets: {
    countdown: {
      defaults: { enabled: false, zoom: 100, name: '', date: '', style: 'card' },
      sharing: { zoom: 'look', name: 'content', date: 'content', style: 'look' },
      choices: { style: ['card', 'plain'] },
    },
  },
};
```

- `look` settings are always shared. `content` is shared only when someone ticks it. `private` never leaves the device.
- A setting without a class counts as private. `checkDefinitions(definitions)` lists them, so a test can fail when someone adds a setting and forgets.
- The class of a parent covers what is inside it.
- `choices` limits a setting to known values. `lists` gives an example entry for a list. Only the parts in the example are ever written or read, so usage counts and the like stay out.
- `enabled` is left out. Being in the setup means a widget is shown.
- A definition can be a function of the settings. Custom widgets use this with `recipeDefinition(recipe)` from `@mue/widget-kit/recipe`.

## Write and read

```ts
import { createSetup, findContent, readSetup } from '@mue/widget-kit/setup';

const found = findContent(state, definitions);
const setup = createSetup(state, definitions, { content: [found[0].id] });

const { setup: clean, dropped } = readSetup(untrusted, definitions);
```

Only values that differ from the defaults are written. That means changing a default later changes how old setups look, so avoid it.

`readSetup` never throws. What it leaves out is in `dropped`, with a path and a reason. Without definitions it checks the shape and leaves the settings as they are, which is enough for a website.

## A page or a widget

`kindOf(setup)` says how to use one. `page` replaces the look and layout. `widgets` has no look and no places, because someone shared a widget on its own, so add those to the page that is there. `nothing` has neither.

## A quote and its author

The author of a quote used to be part of the `quote` widget. Mue now has a widget for it, `quoteInfo`.

```json
{
  "v": 1,
  "widgets": [
    { "type": "quote", "place": ["bottom", 0, 120] },
    { "type": "quoteInfo", "place": ["bottom", 0, 40], "settings": { "zoom": 150 } }
  ]
}
```

- `quote` in the settings of `quoteInfo` says which quote it follows. It counts the quotes from the top of the setup, starting at 0, and 0 is left out.
- A quote that no `quoteInfo` follows shows its author underneath, as it always did. `"authorDetails": false` in its settings means there is no author.

So old setups keep their author, and a new setup still makes sense to something that doesn't know `quoteInfo`.

## Addresses

The package doesn't know which settings hold an address. Check each one from a link with `publicSiteOf(address)` before showing or opening it. It gives the site, or nothing for local, private and special addresses such as `http://127.0.0.1` or `chrome://settings`.
