---
title: Limits
description: What a recipe can't do, and why.
---

Anyone can make a widget, and people add them without reading the file. These limits keep that safe, and keep new tabs fast.

## Staying safe

| Limit                                              | Why                                                                                |
| -------------------------------------------------- | ---------------------------------------------------------------------------------- |
| No code and no HTML                                | A widget can only draw Mue's own blocks, so it can't read or change anything else. |
| Only public `https` sites                          | A widget must not reach a printer, router or work site on someone's network.       |
| An option can't change the site                    | People see which sites a widget contacts before they add it.                       |
| One site's data can't be used in another's address | It could carry information from one to the other.                                  |
| No cookies, logins or keys                         | The sites don't learn who is asking, beyond what any visit shows.                  |
| Pictures only from sites in `images`               | A picture is a visit to its site too.                                              |
| What people save can't be used in an address       | It would tell the site what they wrote.                                            |
| A widget that saves things can't show pictures     | The choice of picture could give it away.                                          |
| Places are rounded to about a kilometre            | Enough for weather, but not for a home.                                            |

## Staying fast

| What                         | The most        |
| ---------------------------- | --------------- |
| Size of a recipe             | 32 KB           |
| Options                      | 12              |
| Choices in an option         | 50              |
| Things in a list option      | 20              |
| Things saved                 | 6               |
| Length of a saved list       | 100             |
| Addresses                    | 4               |
| Picture sites                | 5               |
| Blocks                       | 100             |
| Blocks inside blocks         | 8 deep          |
| Things shown from a list     | 50              |
| Blocks drawn in the end      | 400             |
| Squares in a chart           | The last 371    |
| Size of an answer            | 1 MB            |
| Time to answer               | 10 seconds      |
| How often to ask             | Every 5 minutes |
| Things read from a long list | The first 1,000 |

If a site is slow or offline, the widget keeps the last answer it had.

## Newer recipes

If a recipe uses a block or formatter that a version of Mue doesn't know, that part shows nothing and the rest still works.
