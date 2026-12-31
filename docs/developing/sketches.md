---
title: Sketches
description: A picture of a setup, with real looking widgets.
---

```tsx
import { SetupSketch } from '@mue/widget-kit/sketch-view';

<SetupSketch setup={setup} label="Study corner" />;
```

It draws the widgets as they look in Mue, in the theme, colours, font and surface of the setup, and with the settings that change how they look. What is in them is always a sample, never what someone wrote. A look without widgets is drawn on a sample page, and widgets shared on their own are drawn close up.

- `background` is what is behind the widgets, as any CSS background. Without one it is the colour of the setup, or see-through when the setup shows a photo, so put a photo behind it. `backdropOf(look)` from `@mue/widget-kit/sketch` says whether it does, and with which `filter` and `blur`.
- `shade` is `light` or `dark`, for setups that follow the browser. Without it they use the tokens of [@mue/ui](https://github.com/mue/ui) on the page, so import that theme.
- `font` is the font of your page. The font of a setup is used when the page has loaded it, which is up to you.
- `custom(recipe)` gives the `title` and `icon` of a custom widget.

## Pictures made on a server

`drawSetup(setup, options)` from `@mue/widget-kit/sketch-view` gives plain elements with inline styles and no hooks, so tools such as Satori can draw them. Unless `flat` is `false` it leaves out shadows and blur, which are slow to draw there. Icons are slow there too, so `icon(name, size, colour)` can draw them another way, such as with a font.

```tsx
import { screenFor } from '@mue/widget-kit/sketch';
import { drawSetup } from '@mue/widget-kit/sketch-view';

const screen = screenFor(setup, 1200 / 630);

drawSetup(setup, {
  screen,
  shade: 'dark',
  unit: (pixels) => `${(pixels * 1200) / screen.width}px`,
});
```

`screenFor(setup, ratio)` is the size of the page to draw: 1440 pixels wide, or more when a column wouldn’t fit.

`sketchSetup(setup, { width, height })` from `@mue/widget-kit/sketch` gives boxes alone. The sizes are typical ones, not measured.
