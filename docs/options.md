---
title: Options
description: Let people change your widget.
---

Each option becomes a setting next to the widget. Use its value anywhere with `{options.key}`.

Always give a default that works, so the widget shows something as soon as it is added.

## Every option

| Part    | Value | Default | What it does                        |
| ------- | ----- | ------- | ----------------------------------- |
| `key`   | Text  | Needed  | The name you use in {options.name}. |
| `type`  | Text  | Needed  | What kind of option it is.          |
| `label` | Text  | Needed  | What people see next to it.         |
| `hint`  | Text  |         | A sentence that explains it.        |

## Text

A box to type in.

```json
{ "key": "name", "type": "text", "label": "Project name", "default": "mue/mue" }
```

| Part          | Value | Default | What it does                         |
| ------------- | ----- | ------- | ------------------------------------ |
| `default`     | Text  |         | What it starts with.                 |
| `placeholder` | Text  |         | Faint words shown while it is empty. |

## Number

A number. You can set the smallest and largest.

```json
{ "key": "goal", "type": "number", "label": "Goal", "default": 10, "min": 1 }
```

| Part      | Value    | Default | What it does         |
| --------- | -------- | ------- | -------------------- |
| `default` | A number |         | What it starts with. |
| `min`     | A number |         | The smallest number. |
| `max`     | A number |         | The largest number.  |

## Choice

One thing from a list. Without a default, the first one is used.

```json
{
  "key": "to",
  "type": "choice",
  "label": "Currency",
  "choices": [{ "value": "GBP", "label": "Pounds" }, "EUR"]
}
```

| Part      | Value             | Default | What it does                                                  |
| --------- | ----------------- | ------- | ------------------------------------------------------------- |
| `choices` | A list of choices | Needed  | The list. Each is a word, or a value with a label people see. |
| `default` | Text              |         | The value picked at first.                                    |

## List

Several things people write themselves, one on each line. Use it with a list block.

```json
{ "key": "habits", "type": "list", "label": "Habits", "default": ["Read", "Walk"] }
```

| Part          | Value           | Default | What it does                         |
| ------------- | --------------- | ------- | ------------------------------------ |
| `default`     | A list of words |         | What it starts with.                 |
| `placeholder` | Text            |         | Faint words shown while it is empty. |

## Switch

On or off.

```json
{ "key": "chart", "type": "switch", "label": "Show the chart", "default": true }
```

| Part      | Value             | Default | What it does          |
| --------- | ----------------- | ------- | --------------------- |
| `default` | `true` or `false` |         | Whether it starts on. |

## Date

A day, written as year, month, day.

```json
{ "key": "start", "type": "date", "label": "First day", "default": "2027-01-01" }
```

| Part      | Value                       | Default | What it does            |
| --------- | --------------------------- | ------- | ----------------------- |
| `default` | A day, such as `2027-01-31` |         | The day it starts with. |

## Place

A town or city people search for. Use .name, .lat and .lon. It is rounded to about a kilometre and never shared.

```json
{
  "key": "place",
  "type": "place",
  "label": "Place",
  "default": { "name": "London", "lat": 51.51, "lon": -0.13 }
}
```

| Part      | Value   | Default | What it does              |
| --------- | ------- | ------- | ------------------------- |
| `default` | A place |         | The place it starts with. |
