---
title: Data
description: Read information from a website.
---

Many websites have an address that gives plain data, made for other programs to read. It is often called an API. It looks like this in a recipe.

```json
{
  "v": 1,
  "options": [{ "key": "project", "type": "text", "label": "Project", "default": "mue/mue" }],
  "data": {
    "project": { "url": "https://api.github.com/repos/{options.project}", "every": 60 }
  },
  "view": { "text": "{data.project.stargazers_count} stars" }
}
```

`project` is a name you choose. `every` is how many minutes to keep the answer. The shortest is 5 and the longest is a week. Leave it out for an hour.

## Finding your way around

Open the address in a browser to see what it gives. Then follow the names, with a dot between them.

```json
{ "race": { "name": "Monaco", "winners": [{ "driver": "Ann" }, { "driver": "Bo" }] } }
```

- `{data.season.race.name}` is Monaco, if you called the address `season`.
- `{data.season.race.winners.0.driver}` is Ann. Lists count from 0.
- `{data.season.race.winners | count}` is 2.

If a name isn't there, you get nothing. The block is left out and nothing breaks.

## Where values come from

| Start      | What it is                                                       |
| ---------- | ---------------------------------------------------------------- |
| `data.`    | What the addresses gave.                                         |
| `options.` | What the person picked.                                          |
| `saved.`   | What the person typed or ticked. It can't be used in an address. |
| `item`     | The current thing, inside a [list](blocks.md#list).              |
| `now`      | The date and time right now.                                     |

To show a real `{` or `}`, write it twice.

## Using options in an address

You can put options after the name of the site. Mue makes them safe for you. An option can't change which site is contacted.

You can use the date too, with [part](formatters.md#part).

```json
{
  "v": 1,
  "data": {
    "day": {
      "url": "https://en.wikipedia.org/api/rest_v1/feed/onthisday/selected/{now | part:month}/{now | part:day}",
      "every": 720
    }
  },
  "view": { "text": "{data.day.selected.0.text}" }
}
```

If an option in an address is empty, Mue doesn't ask for anything until it is filled in.

## Pictures

If the address of a picture is in the data, name the site it comes from in `images`. People see every site a widget contacts before they add it, and this is how Mue knows.

```json
{
  "v": 1,
  "data": { "dog": { "url": "https://dog.ceo/api/breeds/image/random" } },
  "images": ["images.dog.ceo"],
  "view": { "image": "{data.dog.message}", "alt": "A dog" }
}
```

## Choosing a source

- It must start with `https` and give JSON, which looks like the examples above.
- It must work without a key or an account. A key in a recipe would be public.
- It must allow other sites to read it. [Testing](testing.md) shows how to tell.
- Read its rules. Many ask for a credit. A small link does that well.

```json
{ "link": "https://open-meteo.com/", "text": "Data from Open-Meteo", "size": "small" }
```
