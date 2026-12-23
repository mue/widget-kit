---
title: Your first widget
description: Make a widget that shows a cat fact, in five minutes.
---

You need a text editor, such as Notepad, TextEdit or VS Code, and Mue.

## 1. Say hello

Make a file called `cat-fact.json` and put this in it.

```json
{
  "name": "Cat fact",
  "description": "A new fact about cats every hour.",
  "type": "widget",
  "author": "Your name",
  "recipe": {
    "v": 1,
    "view": { "text": "Hello" }
  }
}
```

The first four lines are what people see in the marketplace. The recipe is the widget. This one only says hello.

The quotes, commas and brackets matter. If something is missing, Mue tells you where to look.

## 2. Get some data

Open [catfact.ninja/fact](https://catfact.ninja/fact) in your browser. You see something like this.

```json
{ "fact": "Cats sleep for most of the day.", "length": 31 }
```

That is data a widget can read. Add the address to the recipe, and give it a name. Here the name is `cat`.

```json
{
  "v": 1,
  "data": {
    "cat": { "url": "https://catfact.ninja/fact", "every": 60 }
  },
  "view": { "text": "{data.cat.fact}" }
}
```

`every` is how many minutes to wait before asking again.

`{data.cat.fact}` means: from the data, take `cat`, then take its `fact`. Anything between `{` and `}` is replaced when the widget is drawn.

## 3. Make it look right

A view can be a list. The blocks go under each other.

```json
{
  "v": 1,
  "data": {
    "cat": { "url": "https://catfact.ninja/fact", "every": 60 }
  },
  "view": [{ "row": [{ "icon": "cat" }, { "label": "Cat fact" }] }, { "text": "{data.cat.fact}" }]
}
```

## 4. Let people change it

Some facts are long. This option lets people pick how long.

```json
{
  "v": 1,
  "options": [
    {
      "key": "length",
      "type": "number",
      "label": "Longest fact",
      "default": 150,
      "min": 50,
      "max": 300
    }
  ],
  "data": {
    "cat": { "url": "https://catfact.ninja/fact?max_length={options.length}", "every": 60 }
  },
  "view": [{ "row": [{ "icon": "cat" }, { "label": "Cat fact" }] }, { "text": "{data.cat.fact}" }]
}
```

## 5. Try it

See [testing](testing.md) for how to open the file in Mue and what to check before you share it.
