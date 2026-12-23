---
title: Testing a widget
description: Check a widget before you share it.
---

## Open it in Mue

1. Open **Library** in Mue, choose **Sideload** and pick your file.
2. Mue checks it first. If something is wrong, it lists each part and what to write instead.
3. Choose **Show a preview** to see it with real data, then **Add to my page**.

When you change the file, sideload it again. The widget on your page updates straight away. Mue only asks again if it now contacts another site. Keep the same `name`, because that is how Mue knows it is the same widget.

- `view[1].text` means the `text` of the second block. Counting starts at 0.
- A warning means that part shows nothing, but the widget still works.

## Get help while you type

Editors such as VS Code can suggest names and underline mistakes. Add this as the first line of the file, after the `{`.

```json
{
  "$schema": "https://raw.githubusercontent.com/mue/widget-kit/main/schema/widget.json",
  "name": "Hello",
  "description": "Says hello.",
  "type": "widget",
  "author": "Your name",
  "recipe": { "v": 1, "view": { "text": "Hello" } }
}
```

## If there is no data

1. Open the address in a browser, with your options filled in. If you see an error there, the address is wrong.
2. If it works there but not in Mue, the site may not allow others to read it. Ask the site, or use another one.
3. Compare the names with what you wrote. Capital letters matter.

## Before you share it

- Try it with every option changed, and with text options empty.
- Try it in light and dark, and with a long name or a big number.
- Turn off the internet. It should show the last data, not something broken.
- Describe pictures, charts and bars in words, for people who use a screen reader.
- Check that the site is happy with this use, and give credit if it asks.

## For people who use a terminal

Clone [the project](https://github.com/mue/widget-kit), put your file in `examples/custom` and run `bun run live`. It asks the real sites and prints what each widget shows.
