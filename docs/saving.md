---
title: Saving
description: Let people type, tick and count things in your widget.
---

A widget can remember things, such as what someone wants to do today. Say what it remembers in `saved`, then use a block that changes it.

```json
{
  "v": 1,
  "saved": { "focus": { "type": "text", "reset": "day" } },
  "view": [
    { "input": "focus", "label": "What is your main focus today?" },
    { "text": "You can do it.", "when": "{saved.focus}" }
  ]
}
```

`focus` is a name you choose. Use its value anywhere with `{saved.focus}`.

## What it can hold

| Type     | What it holds            | Blocks that change it      |
| -------- | ------------------------ | -------------------------- |
| `text`   | Up to 200 characters     | `input`, `button`          |
| `number` | A number, starting at 0  | `button`                   |
| `switch` | On or off                | `check`, `button`          |
| `list`   | Up to 100 pieces of text | `input`, `check`, `button` |

A widget can have 6 of them. With `"reset": "day"` it starts again each day, in the person's own time zone.

## Tick each thing in a list

A `check` can keep what is ticked in a saved list. `value` is what goes in the list.

```json
{
  "v": 1,
  "options": [
    { "key": "things", "type": "list", "label": "Things to do", "default": ["Read", "Walk"] }
  ],
  "saved": { "done": { "type": "list", "reset": "day" } },
  "view": {
    "list": { "check": "done", "value": "{item}", "text": "{item}" },
    "each": "{options.things}"
  }
}
```

The `days` and `streak` formatters help with habits. The habit tracker in `examples` uses both.

## Show the last few weeks

`squares` can draw the days in a saved list. Give it the days to show, and the ticked ones in `ticked`.

```json
{
  "v": 1,
  "saved": { "days": { "type": "list" } },
  "view": [
    { "check": "days", "value": "{now | part:date}", "text": "Read today" },
    {
      "squares": "{now | days:49}",
      "ticked": "{saved.days}",
      "alt": "Days you read in the last seven weeks",
      "tone": "good"
    }
  ]
}
```

## It stays private

What people save is theirs. It is never included when they share their setup or the widget, and no site can learn it:

- An address can't use `saved`, or a thing from a list that comes from `saved`.
- A widget that saves things can't show pictures, because asking for a picture could tell a site what someone wrote.
