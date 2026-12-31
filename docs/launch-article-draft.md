---
title: Unix cron and Quartz cron are not the same language
published: true
description: How to convert unix cron to quartz cron (and back) without off-by-one Sundays — the three ways cron silently breaks crossing from crontab into Quartz, and a zero-dependency TypeScript toolkit that translates both directions.
tags: cron, typescript, node, devops
---

# Unix cron and Quartz cron are not the same language

Every so often, someone on my team copies a perfectly good `crontab` line into a Spring scheduler or an AWS EventBridge rule, and something changes silently. The job now runs on a different day. Or it never runs at all. Or it runs every single day *in addition to* the intended weekday.

The problem is that "cron" is not one format. It's two dialects that look identical right up until they aren't:

| | Unix (`crontab`) | Quartz |
| :-- | :-- | :-- |
| Fields | 5 — `min hour dom month dow` | 6–7 — `sec min hour dom month dow [year]` |
| Sunday | `0` (and `7`) | `1` |
| "Either day field" | `*` in both is fine | exactly one of dom/dow must be `?` |
| Fancy day tokens | none | `L`, `W`, `#` |

And that table hides the three landmines that actually bite people:

1. **Off-by-one Sundays.** Unix `0 9 * * 1-5` (weekdays) becomes Quartz `0 0 9 ? * 2-6`. Renumber the day-of-week field by hand and miss one value, and your "weekdays only" job quietly runs on Saturdays.
2. **The seconds field.** Quartz always has one. Forget it when converting Unix → Quartz and your "9 AM" job becomes "every second during the 9 o'clock hour".
3. **The `?` rule.** Quartz wants exactly one of day-of-month / day-of-week to be `?`. Unix has no such token, so a naive string copy produces an expression that some schedulers reject and others "helpfully" fix for you.

## So I built a translator

[cron-converter-u2q](https://www.npmjs.com/package/cron-converter-u2q) is a zero-dependency TypeScript library (and CLI) that converts in **both** directions — and does the three other things you always need next to a conversion:

```typescript
import { CronConverterU2Q, CronDescriberU2Q, getNextRuns } from 'cron-converter-u2q';

CronConverterU2Q.unixToQuartz('0 9 * * 1-5');    // "0 0 9 ? * 2-6 *"
CronConverterU2Q.quartzToUnix('0 0 12 ? * 2 *'); // "0 12 * * 1"

CronDescriberU2Q.describeUnix('30 9 * * 1-5');
// "At 9:30 AM from Monday to Friday"

getNextRuns('*/15 * * * *', 3); // next 3 run times as Date[]
```

There are existing tools that do one of these jobs well — `cronstrue` describes, `cron-parser` parses, `cron-to-quartz` converts one way. I wanted the whole pipeline in one dependency-free install, so I wrote it. Some details I'm a bit proud of:

- `quartzToUnix` **throws** when the Quartz seconds field isn't `0`, instead of silently changing your schedule's frequency. Unix has no second resolution; pretending otherwise is how you get the every-second incident.
- `unixToQuartz` always emits exactly one `?`, the way the Quartz spec demands.
- `@daily`, `@hourly` and friends are accepted on the Unix side.

The CLI is the fastest way to kick the tires — no install needed:

```bash
npx cron-converter-u2q "0 9 * * 1-5"
```

One command prints the detected dialect, validity in both dialects, the converted expression, an English description, and the next three run times.

If you'd rather click than type, there's also a [web playground](https://rahu619.github.io/cron-converter-u2q/) running the same library in the browser: a Unix box and a Quartz box that stay in sync as you edit either one, with the description and next runs underneath. Useful when you just need to check one expression and don't want a dependency in your project at all.

## Honest limitations

- It translates and explains schedules; it doesn't run jobs.
- Quartz-only tokens like `L`, `W`, `#` don't all have Unix equivalents — the README documents exactly what survives each direction.
- The built-in description locale is English; other languages plug in via `registerLocale` (the README ships a complete German example).

## Where to find it

- npm: `npm install cron-converter-u2q`
- GitHub: [rahu619/cron-converter-u2q](https://github.com/rahu619/cron-converter-u2q) — a star genuinely helps a small package get found.

If your team has a cron dialect horror story — a "weekdays" job that ran on Saturdays, a "first Monday" trigger that fired on the second Tuesday — I'd love to read it in the comments. Those edge cases become regression tests.
