---
title: Blocks
description: The parts a widget is built from.
---

A view is one block, or a list of blocks that go under each other. Each block starts with its own name. The other parts are up to you, unless the table says they are needed.

A block with nothing to show is left out, so you don’t need to hide it yourself.

## Text

A line or a paragraph of words.

```json
{ "text": "Hello, {options.name}", "size": "large" }
```

| Part    | Value                                                 | Default | What it does                               |
| ------- | ----------------------------------------------------- | ------- | ------------------------------------------ |
| `text`  | Text or `{…}`                                         | Needed  | The words to show.                         |
| `size`  | `small`, `normal`, `large`                            | normal  | How big the words are.                     |
| `tone`  | `normal`, `muted`, `good`, `warning`, `bad`, or `{…}` | normal  | The colour of the words.                   |
| `bold`  | `true` or `false`                                     |         | Makes the words heavier.                   |
| `lines` | 1 to 10                                               |         | The most lines to show before cutting off. |

## Value

The main number or word of the widget, shown big.

```json
{ "value": "{data.price.gbp | currency:GBP}" }
```

| Part    | Value                                                 | Default | What it does             |
| ------- | ----------------------------------------------------- | ------- | ------------------------ |
| `value` | Text or `{…}`                                         | Needed  | What to show.            |
| `size`  | `normal`, `large`                                     | normal  | How big it is.           |
| `tone`  | `normal`, `muted`, `good`, `warning`, `bad`, or `{…}` | normal  | The colour of the words. |

## Label

A small, quiet title for what is next to it.

```json
{ "label": "Sunrise" }
```

| Part    | Value         | Default | What it does       |
| ------- | ------------- | ------- | ------------------ |
| `label` | Text or `{…}` | Needed  | The words to show. |

## Badge

A word or two in a small rounded shape, for a state such as Open.

```json
{ "badge": "Good service", "tone": "good" }
```

| Part    | Value                                                 | Default | What it does             |
| ------- | ----------------------------------------------------- | ------- | ------------------------ |
| `badge` | Text or `{…}`                                         | Needed  | The words to show.       |
| `tone`  | `normal`, `muted`, `good`, `warning`, `bad`, or `{…}` | normal  | The colour of the words. |

## Icon

A small drawing from a fixed list. It is only decoration, so say the same thing in words.

```json
{ "icon": "sunrise" }
```

| Part   | Value                                                 | Default | What it does             |
| ------ | ----------------------------------------------------- | ------- | ------------------------ |
| `icon` | One of the names below, or `{…}`                      | Needed  | The name of the icon.    |
| `size` | `small`, `normal`, `large`                            | normal  | How big it is.           |
| `tone` | `normal`, `muted`, `good`, `warning`, `bad`, or `{…}` | normal  | The colour of the words. |

## Image

A picture from the internet. Its site must be in the images list.

```json
{ "image": "{data.dog.message}", "alt": "A dog" }
```

| Part    | Value                      | Default | What it does                                          |
| ------- | -------------------------- | ------- | ----------------------------------------------------- |
| `image` | An https address           | Needed  | The address of the picture. It must start with https. |
| `alt`   | Text or `{…}`              | Needed  | What is in the picture, for people who can’t see it.  |
| `size`  | `small`, `medium`, `large` | large   | Large fills the width of the widget.                  |
| `shape` | `rounded`, `round`         | rounded | The shape of its corners.                             |

## Link

Words that open a page.

```json
{ "link": "https://www.coingecko.com", "text": "Powered by CoinGecko" }
```

| Part   | Value             | Default | What it does                                   |
| ------ | ----------------- | ------- | ---------------------------------------------- |
| `link` | An https address  | Needed  | The address to open. It must start with https. |
| `text` | Text or `{…}`     | Needed  | The words to show.                             |
| `size` | `small`, `normal` | normal  | Use small to say where the data comes from.    |

## Progress

A bar that fills up. It takes a number from 0 to 100.

```json
{ "progress": "{now | through:year}", "label": "How much of the year has gone" }
```

| Part       | Value                                                 | Default | What it does                                     |
| ---------- | ----------------------------------------------------- | ------- | ------------------------------------------------ |
| `progress` | Text or `{…}`                                         | Needed  | How full it is, from 0 to 100.                   |
| `label`    | Text or `{…}`                                         | Needed  | What the bar shows, for people who can’t see it. |
| `tone`     | `normal`, `muted`, `good`, `warning`, `bad`, or `{…}` | normal  | The colour of the words.                         |

## Spark

A small line chart. It takes a list of numbers.

```json
{ "spark": "{data.week.days | pick:visits}", "label": "Visits this week" }
```

| Part    | Value                                                 | Default | What it does                                       |
| ------- | ----------------------------------------------------- | ------- | -------------------------------------------------- |
| `spark` | Text or `{…}`                                         | Needed  | The list of numbers.                               |
| `label` | Text or `{…}`                                         | Needed  | What the chart shows, for people who can’t see it. |
| `tone`  | `normal`, `muted`, `good`, `warning`, `bad`, or `{…}` | normal  | The colour of the words.                           |

## Squares

A chart of small squares, one for each day. The bigger the number, the stronger the colour. It fills each column from the top, and shows the latest days when there isn’t room for all of them.

```json
{
  "squares": "{data.year.days | pick:visits}",
  "start": "{data.year.days.0.date}",
  "alt": "Visits in the last year"
}
```

| Part      | Value                                                 | Default | What it does                                                                                                   |
| --------- | ----------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------- |
| `squares` | Text or `{…}`                                         | Needed  | The list of numbers, oldest first. The last 371 are used. With ticked, a list of days.                         |
| `alt`     | Text or `{…}`                                         | Needed  | What the chart shows, for people who can’t see it.                                                             |
| `max`     | A number, or `{…}`                                    |         | The number that gets the strongest colour. Without it, the biggest one in the list.                            |
| `ticked`  | Text or `{…}`                                         |         | The days to colour in, such as a saved list. Use it when squares is a list of days.                            |
| `start`   | Text or `{…}`                                         |         | The day of the first thing in the list, so that each row is a day of the week. A list of days doesn’t need it. |
| `week`    | `monday`, `sunday`                                    | monday  | The day in the top row.                                                                                        |
| `rows`    | 1 to 10                                               | 7       | How many squares are in a column. Only 7 can be days of the week.                                              |
| `tone`    | `normal`, `muted`, `good`, `warning`, `bad`, or `{…}` | normal  | The colour of the squares.                                                                                     |

## Divider

A thin line between two parts.

```json
{ "divider": true }
```

| Part      | Value             | Default | What it does |
| --------- | ----------------- | ------- | ------------ |
| `divider` | `true` or `false` | Needed  | Always true. |

## Input

A box people type in. What they type is kept in saved. With a list, each thing is added to it.

```json
{ "input": "focus", "label": "What is your main focus today?" }
```

| Part    | Value             | Default | What it does                        |
| ------- | ----------------- | ------- | ----------------------------------- |
| `input` | A name in `saved` | Needed  | Where it is kept.                   |
| `label` | Text or `{…}`     | Needed  | What to type. It shows while empty. |
| `size`  | `normal`, `large` | normal  | How big it is.                      |

## Check

A box to tick. It is kept in a saved switch, or in a saved list that holds what is ticked.

```json
{ "check": "done", "text": "{saved.focus}" }
```

| Part     | Value             | Default | What it does                                    |
| -------- | ----------------- | ------- | ----------------------------------------------- |
| `check`  | A name in `saved` | Needed  | Where it is kept.                               |
| `text`   | Text or `{…}`     | Needed  | The words next to it.                           |
| `value`  | Text or `{…}`     |         | What to put in the list when it is ticked.      |
| `hidden` | `true` or `false` |         | Only reads the words out, without showing them. |

## Button

Changes something in saved when it is pressed. Without to, add or remove, it clears it.

```json
{ "button": "Drink a glass", "save": "glasses", "add": 1 }
```

| Part     | Value                            | Default | What it does                                                  |
| -------- | -------------------------------- | ------- | ------------------------------------------------------------- |
| `button` | Text or `{…}`                    | Needed  | What the button says.                                         |
| `save`   | A name in `saved`                | Needed  | What it changes.                                              |
| `to`     | Text or `{…}`                    |         | The new value.                                                |
| `add`    | A number, or `{…}`               |         | A number to add, or something to put in a list.               |
| `remove` | Text or `{…}`                    |         | What to take out of a list.                                   |
| `icon`   | One of the names below, or `{…}` |         | Shows an icon instead of the words, which are still read out. |

## Stack

Puts blocks under each other. A plain list of blocks does the same.

```json
{ "stack": [{ "label": "Now" }, { "value": "12:00" }], "gap": "small" }
```

| Part    | Value                              | Default | What it does                      |
| ------- | ---------------------------------- | ------- | --------------------------------- |
| `stack` | A block, or a list of blocks       | Needed  | The blocks, from top to bottom.   |
| `gap`   | `none`, `small`, `normal`, `large` | normal  | The space between the blocks.     |
| `align` | `start`, `center`, `end`           | start   | Which side the blocks line up on. |

## Row

Puts blocks side by side.

```json
{ "row": [{ "text": "Sunset" }, { "text": "15:54" }], "align": "spread" }
```

| Part    | Value                              | Default | What it does                                         |
| ------- | ---------------------------------- | ------- | ---------------------------------------------------- |
| `row`   | A block, or a list of blocks       | Needed  | The blocks, from left to right.                      |
| `gap`   | `none`, `small`, `normal`, `large` | normal  | The space between the blocks.                        |
| `align` | `start`, `center`, `end`, `spread` | start   | Spread pushes the first and last block to the edges. |

## Grid

Puts blocks in columns of the same width.

```json
{ "grid": [{ "text": "One" }, { "text": "Two" }], "columns": 2 }
```

| Part      | Value                              | Default | What it does                            |
| --------- | ---------------------------------- | ------- | --------------------------------------- |
| `grid`    | A block, or a list of blocks       | Needed  | The blocks. They fill each row in turn. |
| `columns` | 1 to 4                             | 2       | How many columns.                       |
| `gap`     | `none`, `small`, `normal`, `large` | normal  | The space between the blocks.           |

## List

Repeats a block for each thing in a list. Inside it, item is the current thing.

```json
{ "list": { "text": "{item.name}" }, "each": "{data.lines}", "max": 5 }
```

| Part     | Value                              | Default | What it does                        |
| -------- | ---------------------------------- | ------- | ----------------------------------- |
| `list`   | A block, or a list of blocks       | Needed  | The block to repeat.                |
| `each`   | Text or `{…}`                      | Needed  | The list to go through.             |
| `max`    | 1 to 50, or `{…}`                  | 10      | The most things to show.            |
| `empty`  | Text or `{…}`                      |         | What to say when the list is empty. |
| `gap`    | `none`, `small`, `normal`, `large` | normal  | The space between the blocks.       |
| `across` | `true` or `false`                  |         | Puts the things next to each other. |

## Showing and hiding

These work on every block.

| Part     | Value         | Default | What it does                                   |
| -------- | ------------- | ------- | ---------------------------------------------- |
| `when`   | Text or `{…}` |         | Show the block only when this gives something. |
| `unless` | Text or `{…}` |         | Show the block only when this gives nothing.   |

```json
{ "badge": "Windy", "when": "{data.wind | above:40}" }
```

Nothing, zero, `false` and an empty list all count as nothing.

## Icons

`activity`, `alarm-clock`, `arrow-down`, `arrow-right`, `arrow-up`, `baby`, `banknote`, `bell`, `bike`, `bird`, `book-open`, `bus`, `cake`, `calendar`, `camera`, `car`, `cat`, `check`, `chef-hat`, `circle`, `circle-dot`, `clock`, `cloud`, `cloud-rain`, `cloud-snow`, `cloud-sun`, `coffee`, `coins`, `compass`, `croissant`, `dog`, `download`, `droplets`, `dumbbell`, `eye`, `film`, `fish`, `flag`, `flame`, `gamepad-2`, `gift`, `git-fork`, `git-pull-request`, `globe`, `graduation-cap`, `hash`, `heart`, `house`, `info`, `landmark`, `leaf`, `lightbulb`, `map-pin`, `medal`, `message-circle`, `moon`, `mountain`, `music`, `newspaper`, `package`, `palette`, `party-popper`, `paw-print`, `pizza`, `plane`, `rabbit`, `rocket`, `satellite`, `ship`, `shopping-cart`, `smile`, `snowflake`, `sparkles`, `star`, `sun`, `sunrise`, `sunset`, `tag`, `telescope`, `thermometer`, `ticket`, `timer`, `train-front`, `trees`, `trending-down`, `trending-up`, `triangle-alert`, `trophy`, `tv`, `umbrella`, `users`, `utensils`, `waves`, `wifi`, `wind`, `wrench`, `x`, `zap`.

You can see them all at [lucide.dev](https://lucide.dev/icons).
