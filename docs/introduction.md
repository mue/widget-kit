---
title: Making widgets
description: Build a widget for Mue without writing code.
---

A custom widget is a small text file. It says where to get some information and how to show it. That file is called a recipe.

There is no code in it, so you don't need to be a programmer, and nobody has to trust code from a stranger. Mue reads the recipe, fetches the data and draws the widget with its own parts. It fits in with everything else on the page.

## What you can make

- A price, a score or a status from a website that shares its data.
- A list, such as the latest earthquakes or the next races.
- A picture that changes, such as a dog every hour.
- Something that only needs the time, such as how much of the year has gone.

There are 15 finished ones in the [examples folder](https://github.com/mue/widget-kit/tree/main/examples/custom). Copying one is the quickest way to start.

## What a recipe holds

| Part      | What it is                                                                     |
| --------- | ------------------------------------------------------------------------------ |
| `v`       | The version of the format. It is always `1`.                                   |
| `options` | What people can change, such as which coin or city. See [options](options.md). |
| `data`    | The addresses to read. See [data](data.md).                                    |
| `view`    | What to show. See [blocks](blocks.md).                                         |
| `images`  | The sites pictures come from. See [data](data.md#pictures).                    |
| `card`    | `glass` for a card, or `plain` for words straight on the photo.                |

Only `v` and `view` are needed.

## Ready-made widgets

You can also share widgets Mue already has, set up for something. A family clock with three cities is one. Those have `items` in place of a recipe. There are five in the [examples folder](https://github.com/mue/widget-kit/tree/main/examples/ready).

## Next

Make [your first widget](first-widget.md). It takes about five minutes.
