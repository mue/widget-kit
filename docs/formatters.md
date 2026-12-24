---
title: Formatters
description: Turn raw data into something people can read.
---

Put a formatter after a `|`. Use as many as you like, and they run from left to right.

```json
{ "text": "{data.name | lower | title}" }
```

Some need more information, which goes after a `:`. Square brackets below mean you can leave that part out. It can be a word, a number, or another value such as `options.currency`. Put it in single quotes if it has a `:`, `|` or bracket in it.

```json
{ "value": "{data.price | currency:options.currency}" }
```

Numbers and dates follow the reader’s own language. The results below are for British English on 23 December 2026.

## Numbers

### number

Writes a number the way the reader’s language does, with the decimals you ask for. Add sign to show a plus. Write it as `number[:decimals][:sign]`.

`{data.visits | number}` gives `12,345.68` when the data is `{"visits":12345.678}`.

### currency

Writes an amount of money. Give the currency code, then the decimals if you want to choose them. Write it as `currency:code[:decimals]`.

`{data.price | currency:GBP}` gives `£36,756.50` when the data is `{"price":36756.5}`.

### percent

Adds a percent sign. 12.5 becomes 12.5%. Write it as `percent[:decimals][:sign]`.

`{data.change | percent:1:sign}` gives `+2.3%` when the data is `{"change":2.345}`.

### compact

Shortens a big number.

`{data.stars | compact}` gives `12.3K` when the data is `{"stars":12345}`.

### round

Rounds a number. Use it for sums and addresses. To show a number, use number. Write it as `round[:decimals]`.

`{data.size | round:1}` gives `4.3` when the data is `{"size":4.256}`.

### plus

Adds a number. Write it as `plus:amount`.

`{data.goals | plus:2}` gives `5` when the data is `{"goals":3}`.

### minus

Takes a number away. Write it as `minus:amount`.

`{data.goals | minus:2}` gives `1` when the data is `{"goals":3}`.

### times

Multiplies by a number. Write it as `times:amount`.

`{data.goals | times:2}` gives `6` when the data is `{"goals":3}`.

### divide

Divides by a number. Write it as `divide:amount`.

`{data.goals | divide:2}` gives `1.5` when the data is `{"goals":3}`.

## Dates and times

### date

Writes a date. Choose short, medium, long, full, day, weekday, weekday-short, month or year. You can add a time zone. Write it as `date[:style][:time zone]`.

`{data.launch | date:long}` gives `1 March 2027` when the data is `{"launch":"2027-03-01"}`.

### time

Writes the time of day. It uses the reader’s time zone unless you add another. Write it as `time[:time zone]`.

`{data.start | time:Asia/Tokyo}` gives `14:30` when the data is `{"start":"2027-03-01T05:30:00Z"}`.

### relative

Says how far away a date is, in the past or the future.

`{data.start | relative}` gives `tomorrow` when the data is `{"start":"2026-12-24"}`.

### countdown

Says how long is left until a date. It gives nothing once the date has passed.

`{data.start | countdown}` gives `8 days` when the data is `{"start":"2026-12-31"}`.

### at

Puts a date and a time together, for services that send them apart. Write it as `at:time`.

`{data.day | at:data.hour | time:UTC}` gives `18:00` when the data is `{"day":"2027-03-01","hour":"18:00:00Z"}`.

### shift

Moves a date by a number of days. Use a minus sign to go back. Write it as `shift:days`.

`{now | shift:-7 | part:date}` gives `2026-12-16`.

### part

Takes one part of a date in plain digits. Choose date, year, month, day, hour, minute, second or time. Addresses can only use the first four. Write it as `part:part`.

`{now | part:month}` gives `12`.

### through

Says how much of a day, week, month or year has gone, from 0 to 100. Write it as `through:period`.

`{now | through:year | round}` gives `98`.

### end

Gives the date a day, week, month or year ends, ready for countdown. Write it as `end:period`.

`{now | end:year | countdown}` gives `9 days`.

### days

Gives a list of days that ends with this one, for lists such as the last week. Write it as `days:how many`.

`{now | days:3 | join:', '}` gives `2026-12-21, 2026-12-22, 2026-12-23`.

### streak

Counts how many days in a row are in a list, up to today. Today can still be missing.

`{data.days | streak}` gives `3` when the data is `{"days":["2026-12-20","2026-12-21","2026-12-22"]}`.

## Words

### title

Starts each word with a capital letter.

`{data.coin | title}` gives `Usd Coin` when the data is `{"coin":"usd-coin"}`.

### upper

Makes every letter a capital.

`{data.code | upper}` gives `GBP` when the data is `{"code":"gbp"}`.

### lower

Makes every letter small.

`{data.code | lower}` gives `gbp` when the data is `{"code":"GBP"}`.

### truncate

Cuts long text to a number of characters. Write it as `truncate:length`.

`{data.story | truncate:10}` gives `Once upon…` when the data is `{"story":"Once upon a time"}`.

## Choosing

### default

Used when there is nothing to show. Write it as `default:value`.

`{data.nickname | default:Friend}` gives `Friend` when the data is `{}`.

### if

Picks the first value when there is something, and the second when there isn’t. Write it as `if:when yes[:when no]`.

`{data.open | if:Open:Closed}` gives `Open` when the data is `{"open":true}`.

### is

Checks for one or more exact values. Use it in when, or before if. Write it as `is:value:…`.

`{data.sky | is:sun:cloud | if:Dry:Wet}` gives `Dry` when the data is `{"sky":"sun"}`.

### has

Checks whether something is in a list. Use it in when, or before if. Write it as `has:value`.

`{data.open | has:Monday | if:Open:Closed}` gives `Open` when the data is `{"open":["Monday","Friday"]}`.

### above

Checks if a number is more than another. Write it as `above:number`.

`{data.wind | above:40 | if:Windy:Calm}` gives `Windy` when the data is `{"wind":55}`.

### below

Checks if a number is less than another. Write it as `below:number`.

`{data.wind | below:40 | if:Calm:Windy}` gives `Windy` when the data is `{"wind":55}`.

### steps

Turns a number into words. Give a word, then the number where the next word starts, and so on. Write it as `steps:word:…`.

`{data.air | steps:Good:40:Fair:80:Poor}` gives `Fair` when the data is `{"air":55}`.

## Lists

### first

Takes the first thing in a list.

`{data.queue | first}` gives `Ann` when the data is `{"queue":["Ann","Bo"]}`.

### last

Takes the last thing in a list.

`{data.queue | last}` gives `Bo` when the data is `{"queue":["Ann","Bo"]}`.

### random

Takes one thing from a list, and another one each day. Choose hour, minute or visit to change it more often. Write it as `random[:how often]`.

`{data.words | random:day}` gives `Hello` when the data is `{"words":["Hello"]}`.

### skip

Leaves out the first things in a list. Write it as `skip:how many`.

`{data.queue | skip:1 | join}` gives `Bo, Cy` when the data is `{"queue":["Ann","Bo","Cy"]}`.

### count

Counts a list.

`{data.queue | count} waiting` gives `2 waiting` when the data is `{"queue":["Ann","Bo"]}`.

### join

Writes a list as text. Give what goes between, or leave it out for commas. Write it as `join[:between]`.

`{data.queue | join:' and '}` gives `Ann and Bo` when the data is `{"queue":["Ann","Bo"]}`.

### get

Takes one thing by its name or number. Use it when the name comes from an option. Write it as `get:name`.

`{data.prices | get:GBP}` gives `12` when the data is `{"prices":{"GBP":12}}`.

### pick

Takes the same thing from everything in a list. Use it for charts. Write it as `pick:name`.

`{data.days | pick:rain | join}` gives `1, 4` when the data is `{"days":[{"rain":1},{"rain":4}]}`.

### upcoming

Keeps the things in a list that are today or later. Give the name of the date. Write it as `upcoming:name of the date`.

`{data.events | upcoming:day | pick:name | join}` gives `Next` when the data is `{"events":[{"name":"Old","day":"2026-01-01"},{"name":"Next","day":"2027-01-01"}]}`.
