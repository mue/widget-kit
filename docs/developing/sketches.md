---
title: Sketches
description: A simple drawing of a setup.
---

```tsx
import { SetupSketch } from '@mue/widget-kit/sketch-view';

<SetupSketch setup={setup} label="Study corner" />;
```

It uses tokens from [@mue/ui](https://github.com/mue/ui), so import that theme first. Pass `background` for a photo, as any CSS background.

`sketchSetup(setup, { width, height })` from `@mue/widget-kit/sketch` gives the boxes alone. The sizes are typical ones, not measured, so use it for small previews.
