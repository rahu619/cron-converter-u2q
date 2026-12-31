# cron-converter-u2q

[![npm version](https://img.shields.io/npm/v/cron-converter-u2q)](https://www.npmjs.com/package/cron-converter-u2q)
[![npm downloads](https://img.shields.io/npm/dm/cron-converter-u2q)](https://www.npmjs.com/package/cron-converter-u2q)
[![npm unpacked size](https://img.shields.io/npm/unpacked-size/cron-converter-u2q)](https://www.npmjs.com/package/cron-converter-u2q)
[![Build](https://github.com/rahu619/cron-converter-u2q/actions/workflows/integration.yml/badge.svg)](https://github.com/rahu619/cron-converter-u2q/actions/workflows/integration.yml)
[![License: MIT](https://img.shields.io/npm/l/cron-converter-u2q)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-zero-brightgreen)](package.json)

Cron expressions are write-only code. Nobody glances at `0 0 12 ? * 2#1 *` and
instantly knows it means "at noon, on the first Monday of every month" — you
squint, count fields, and hope. It gets worse when two dialects are involved:
Unix cron calls Sunday `0`, Quartz calls it `1`, and only one of them has ever
heard of the `?` key. If you've ever carried a schedule from `crontab` into
Spring, AWS EventBridge, or anything else that runs Quartz under the hood, you
already know this is where schedules go to quietly misfire.

That's the gap cron-converter-u2q fills — a zero-dependency TypeScript
toolkit that translates between the two cron dialects, plus the three jobs
that always tag along:

* **Convert** between 5-field Unix cron (`crontab`) and 6/7-field Quartz cron — in both directions
* **Validate** expressions with error messages that name the offending field, instead of just "invalid"
* **Describe** schedules in plain English (or any locale you register)
* **Compute** upcoming and past run times, with timezone support

![Flow diagram: Unix cron — the dialect of crontab and CI pipelines — and Quartz cron — the dialect of Spring, Quartz and AWS EventBridge — convert into each other in both directions; either format can also be validated, described in plain English, and turned into next or previous run times, from the library API or the cron-u2q CLI](https://raw.githubusercontent.com/rahu619/cron-converter-u2q/main/assets/cron-flow.svg)

Most cron libraries pick exactly one of those jobs: `cronstrue` describes,
`cron-parser` parses, `cron-to-quartz` converts one way. This one does all
four, in both directions, across the full Quartz dialect (`?`, `L`, `W`, `#`)
plus `@daily`-style macros — and installs with zero dependencies.

## Try it right now

The fastest way to get a feel for the package is throwing an expression at its
CLI — no install step, `npx` fetches it for you:

```bash
npx cron-converter-u2q "*/15 * * * *"
npx cron-converter-u2q "0 0 12 ? * 2#1 *" --count 2
npx cron-converter-u2q "@daily"
```

One command prints the detected format, validity in both dialects, the
converted expression, an English description, and the next run times —
everything the library knows about your expression, at a glance.

Prefer to poke at it in a browser? The [web playground](https://rahu619.github.io/cron-converter-u2q/)
runs this same library: a Unix box and a Quartz box that stay in sync as you
type, with the description and next runs for whichever side you're editing.

> [!TIP]
> Use `--count <n>` to control how many next runs are printed (default 3), and
> `--from <ISO date>` to evaluate the schedule from a specific point in time.

## Why cron-converter-u2q?

Fair question — there are already good cron packages out there; none of them
covers the whole problem. Here's what each one does:

| Capability | cron-converter-u2q | cronstrue | cron-parser | cron-to-quartz |
| :--- | :-: | :-: | :-: | :-: |
| Unix → Quartz conversion | ✅ | — | — | ✅ |
| Quartz → Unix conversion | ✅ | — | — | — |
| Human-readable descriptions | ✅ | ✅ | — | — |
| Validation with field-level errors | ✅ | — | ✅ (Unix only) | — |
| Next / previous run times | ✅ | — | ✅ | — |
| Zero runtime dependencies | ✅ | ✅ | ✅ | ✅ |

> [!NOTE]
> The comparison reflects each package's published scope as of December 2026.
> If one of them has since grown a capability, open an issue and the table
> gets updated.

## Installation

npm, Yarn, or pnpm — take your pick:

```bash
npm install cron-converter-u2q    # npm
yarn add cron-converter-u2q       # yarn
pnpm add cron-converter-u2q       # pnpm
```

### Under a different name

`unix-to-quartz` is this same library published under a second name — the same
repository, the same releases, an unchanged re-export of the API above. It
exists because "unix to quartz" is the phrase people actually search for, and
the canonical name predates that. Install whichever reads better to you; the one
difference is that the alias depends on `cron-converter-u2q` instead of
containing the code, so if a literal zero-dependency install graph matters,
install `cron-converter-u2q`.

## Quick start

All four jobs, one file:

```typescript
import {
  CronConverterU2Q,
  CronValidatorU2Q,
  CronDescriberU2Q,
  getNextRuns,
} from 'cron-converter-u2q';

// 1. Convert Unix to Quartz
const quartz = CronConverterU2Q.unixToQuartz('*/15 * * * *');
console.log(quartz); // "0 */15 * * * ? *"

// Unix macros work too
console.log(CronConverterU2Q.unixToQuartz('@daily'));   // "0 0 0 * * ? *"
console.log(CronConverterU2Q.unixToQuartz('@weekly'));  // "0 0 0 ? * 1 *"
console.log(CronConverterU2Q.unixToQuartz('@monthly')); // "0 0 0 1 * ? *"

// 2. Describe a schedule in plain English
console.log(CronDescriberU2Q.describeUnix('30 9 * * 1-5')); // "At 9:30 AM from Monday to Friday"
console.log(CronDescriberU2Q.describeQuartz('0 0 12 ? * 2#1 *')); // "At noon on 1st Monday"

// Prefer 24-hour clocks? Say so.
console.log(CronDescriberU2Q.describeUnix('30 14 * * *', { use24HourTimeFormat: true })); // "At 14:30"

// 3. List upcoming run times
const nextRuns = getNextRuns('*/15 * * * *', 3);
console.log(nextRuns.map((date) => date.toISOString()));

// 4. Validate before you ship
const isValid = CronValidatorU2Q.isValidUnix('60 * * * *'); // false — there is no minute 60
```

## Supported formats

### Unix cron

The classic. Five fields:

`minute hour day-of-month month day-of-week`

- Day-of-week values are `0-7` in this package, where both `0` and `7`
  represent Sunday (cron has never quite made up its mind).
- When both day-of-month and day-of-week are restricted, Unix uses OR
  semantics: `0 12 1 * 1` fires at noon on the 1st of the month *and* on every
  Monday.

A few worth keeping in your back pocket:

* `*/15 9-17 * * 1-5` - every 15 minutes during business hours, Monday through Friday
* `0 12 1,15 * *` - at 12:00 PM on the 1st and 15th of each month
* `@daily` - every day at midnight

### Quartz cron

Six or seven fields, with seconds up front:

`second minute hour day-of-month month day-of-week [year]`

- Day-of-week values are `1-7`, where `1` is Sunday — one off from Unix, which
  is exactly the kind of detail this library exists to absorb for you.
- Quartz uses `?` to mark one of day-of-month or day-of-week as intentionally
  unspecified.
- Quartz supports `L`, `W`, and `#` in the day fields — last day of month,
  nearest weekday, "the 2nd Friday", and friends. `L-3` means three days before
  the last day.

The ones people copy around:

* `0 0 12 ? * 2#1 *` - at 12:00 PM on the first Monday of every month
* `0 0 0 L * ? *` - at midnight on the last day of every month
* `0 15 10 ? * 6L *` - at 10:15 AM on the last Friday of every month

## API reference

### Conversion

`CronConverterU2Q` converts between both dialects — static methods, nothing
to instantiate:

```typescript
import { CronConverterU2Q } from 'cron-converter-u2q';

CronConverterU2Q.unixToQuartz('*/15 * * * *');   // "0 */15 * * * ? *"
CronConverterU2Q.unixToQuartz('0 12 * * 1');     // "0 0 12 ? * 2 *"
CronConverterU2Q.quartzToUnix('0 0 8 * * ?');    // "0 8 * * *"
CronConverterU2Q.quartzToUnix('0 */5 * ? * 2');  // "*/5 * * * 1"
```

Conversion rules worth knowing:

- `unixToQuartz` always emits exactly one `?` between day-of-month and
  day-of-week, as the Quartz spec requires. When both Unix fields are `*`,
  the day-of-week field becomes `?` (the schedule still runs every day).
- The optional second argument sets the Quartz year:
  `unixToQuartz('0 0 * * *', '2027')` gives `"0 0 0 * * ? 2027"`. Left off, it
  emits `*`.
- Unix day-of-week ranges and steps that reach Sunday via the `7` alias
  (e.g. `5-7`, `1/2`) are converted to the equivalent Quartz day sets.
- `quartzToUnix` requires the Quartz second field to be `0`. Unix cron has
  no second resolution, so any other value throws instead of silently
  changing the schedule's frequency.
- An expression that constrains *both* day-of-month and day-of-week validates
  as Unix but throws on conversion. Quartz has no OR across those two fields,
  so there is nothing honest to emit.

#### @-macro support

The standard Unix macros are first-class — `unixToQuartz`, `validateUnix`,
`isValidUnix`, and `describeUnix` all accept them.

| Macro | Expands to |
| :--- | :--- |
| `@yearly` / `@annually` | `0 0 1 1 *` |
| `@monthly` | `0 0 1 * *` |
| `@weekly` | `0 0 * * 0` |
| `@daily` / `@midnight` | `0 0 * * *` |
| `@hourly` | `0 * * * *` |

`@reboot` is the exception. It names an event rather than a schedule, so it
throws instead of inventing a row for it.

### Validation

`CronValidatorU2Q` checks both dialects. The `isValid*` methods answer
yes-or-no; the `validate*` methods throw — and the error names the field that
broke:

```typescript
import { CronValidatorU2Q } from 'cron-converter-u2q';

CronValidatorU2Q.isValidUnix('*/5 * * * *'); // true
CronValidatorU2Q.isValidQuartz('0 0 12 ? * 2#1 *'); // true

try {
  CronValidatorU2Q.validateUnix('60 * * * *');
} catch (error) {
  console.log(error.message);
}
```

### Description

`CronDescriberU2Q` turns expressions into plain sentences:

```typescript
import { CronDescriberU2Q } from 'cron-converter-u2q';

CronDescriberU2Q.describeUnix('*/15 * * * *');  // "Every 15 minutes"
CronDescriberU2Q.describeUnix('0 0 * * *');     // "At midnight"
CronDescriberU2Q.describeQuartz('0 0 0 L * ?'); // "At midnight on the last day of the month"
CronDescriberU2Q.describeUnix('30 14 * * *', { use24HourTimeFormat: true }); // "At 14:30"
```

Unlike `validate*`, the describer never throws. An expression that fails
validation comes back as `"Invalid Unix cron expression"` (or `"Invalid Quartz
cron expression"`) so it can drop straight into a table cell or a tooltip.

### Next runs

`getNextRuns(expression, count, fromDate?, options?)` returns the next matching run times as `Date` objects.

`getPreviousRuns(expression, count, fromDate?, options?)` returns the previous matching run times.

Both accept an `options` object with `locale` and/or `timezone`:

- `locale` — a registered locale ID or a `CronLocale` object. Its `timezone` field is used automatically.
- `timezone` — an IANA timezone name. Overrides the locale's timezone when both are set.

```typescript
import { getNextRuns, getPreviousRuns, loadLocale } from 'cron-converter-u2q';

// Load a locale that includes timezone: "Europe/Berlin"
await loadLocale('./locales/de.json');

// Locale drives both language (for describer) and timezone (for run times)
getNextRuns('0 9 * * *', 1, new Date(), { locale: 'de' });
getNextRuns('@daily',    2, new Date(), { locale: 'de' });

// Or pass timezone directly (no locale required)
getNextRuns('0 9 * * *', 1, new Date(), { timezone: 'America/New_York' });

// Both: timezone overrides the locale's built-in timezone
getNextRuns('0 9 * * *', 1, new Date(), { locale: 'de', timezone: 'UTC' });

const previousRuns = getPreviousRuns('*/15 * * * *', 3, new Date(), { locale: 'de' });
```

### The CLI

The `npx` commands near the top of this file are the whole interface: one
expression, and the printout described there. Options are `-n, --count
<number>`, `--from <date>` and `-h, --help`; run with `--help` for the rest.

`npx` takes the package name. Once installed as a dependency, the command
itself is the shorter `cron-u2q`, which is what scripts and CI should invoke.

## Compatibility

| Environment | Support |
| :--- | :--- |
| Node.js | Yes, `>=18` |
| CommonJS | Yes |
| ESM | Yes |
| Browser builds via bundlers | Yes |
| Timezone-aware run times | Yes, via the runtime's `Intl` API |

## Limitations

* This library converts and describes cron expressions — it does not schedule jobs.
* `getNextRuns` and `getPreviousRuns` lean on the native `Intl` API for timezone work, so accuracy is only as good as the runtime's IANA timezone database.
* Quartz-only day modifiers — `L`, `W`, `#` — have no Unix equivalent, so `quartzToUnix` throws on them rather than guessing at a substitute.
* Validation enforces the Unix and Quartz field rules this package supports — nothing more exotic.
* Descriptions ship in `en` (English) only; register another language with `registerLocale` or `loadLocale`, optionally carrying a `timezone` so one locale governs both wording and clock offset.

## Custom locales

Only `en` ships built in. Any other language starts life as a locale object —
either load one from a JSON file or pass it inline. Descriptions follow the
locale you pass in `DescriberOptions.locale`, as an ID or the object itself:

```typescript
import { CronDescriberU2Q } from 'cron-converter-u2q';

// English (default)
CronDescriberU2Q.describeUnix('0 9 * * 1-5');
// "At 9:00 AM from Monday to Friday"

// 24-hour format
CronDescriberU2Q.describeUnix('0 9 * * 1-5', { use24HourTimeFormat: true });
// "At 09:00 from Monday to Friday"

// A registered locale, once one exists
CronDescriberU2Q.describeUnix('*/5 * * * *', { locale: 'de' }); // "Jede 5 Minuten"
```

### Loading from a JSON file (Node.js)

`loadLocale(filePath, localeId?)` reads a locale JSON file from disk, compiles it, and registers it. Call it once at startup.

```typescript
import { loadLocale, CronDescriberU2Q } from 'cron-converter-u2q';

// Load and register — locale id comes from the "id" field in the file
await loadLocale('./locales/de.json');

// Or override the locale ID (useful for regional variants)
await loadLocale('./locales/de.json', 'de-AT');

// Then use it anywhere by the registered id
CronDescriberU2Q.describeUnix('*/5 * * * *', { locale: 'de' });  // "Jede 5 Minuten"
CronDescriberU2Q.describeUnix('0 0 * * *',   { locale: 'de' });  // "Um Mitternacht"
```

The JSON file (`de.json`) must conform to the `CronLocaleJSON` shape exported by the package. All `tokens` keys are required. Ordinals are expressed via the optional `ordinalSuffix` field — omitting it produces bare numbers. The optional `timezone` field is the IANA timezone used by `getNextRuns`/`getPreviousRuns` when this locale is passed.

```json
{
  "id": "de",
  "ordinalSuffix": ".",
  "use24HourTimeFormat": true,
  "timezone": "Europe/Berlin",
  "dayNames": ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"],
  "monthNames": ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"],
  "tokens": {
    "at": "Um",
    "every": "jede",
    "from": "von",
    "to": "bis",
    "and": "und",
    "in": "im",
    "on": "am",
    "onThe": "am",
    "ofTheMonth": "des Monats",
    "last": "letzten",
    "lastDay": "letzten Tag",
    "lastWeekday": "letzten Werktag",
    "nearestWeekdayTo": "nächsten Werktag zum",
    "daysBeforeLastDay": "Tage vor dem letzten Tag",
    "midnight": "Um Mitternacht",
    "noon": "Um Mittag",
    "am": "AM",
    "pm": "PM",
    "everyMoment": "Jederzeit",
    "everyHour": "Jede Stunde",
    "everyMinuteOfPrefix": "Jede Minute von",
    "atSecond": "In Sekunde",
    "atMinute": "In Minute",
    "startingFrom": "beginnend ab",
    "invalidDay": "Ungültiger Tag",
    "second": "Sekunde",
    "seconds": "Sekunden",
    "minute": "Minute",
    "minutes": "Minuten",
    "hour": "Stunde",
    "hours": "Stunden",
    "dayOfMonth": "Monatstag",
    "daysOfMonth": "Monatstage",
    "month": "Monat",
    "months": "Monate",
    "dayOfWeek": "Wochentag",
    "daysOfWeek": "Wochentage",
    "year": "Jahr",
    "years": "Jahre",
    "listSeparator": ", ",
    "listFinalSeparator": " und "
  }
}
```

### Inline locale

```typescript
import { registerLocale, CronDescriberU2Q } from 'cron-converter-u2q';

registerLocale({
  id: 'de',
  dayNames: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'],
  monthNames: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
  ordinal: (n) => `${n}.`,
  use24HourTimeFormat: true,
  tokens: {
    at: 'Um', every: 'jede', from: 'von', to: 'bis', and: 'und',
    in: 'im', on: 'am', onThe: 'am', ofTheMonth: 'des Monats',
    last: 'letzten', lastDay: 'letzten Tag', lastWeekday: 'letzten Werktag',
    nearestWeekdayTo: 'nächsten Werktag zum', daysBeforeLastDay: 'Tage vor dem letzten Tag',
    midnight: 'Um Mitternacht', noon: 'Um Mittag', am: 'AM', pm: 'PM',
    everyMoment: 'Jederzeit', everyHour: 'Jede Stunde', everyMinuteOfPrefix: 'Jede Minute von',
    atSecond: 'In Sekunde', atMinute: 'In Minute', startingFrom: 'beginnend ab',
    invalidDay: 'Ungültiger Tag',
    second: 'Sekunde', seconds: 'Sekunden', minute: 'Minute', minutes: 'Minuten',
    hour: 'Stunde', hours: 'Stunden', dayOfMonth: 'Monatstag', daysOfMonth: 'Monatstage',
    month: 'Monat', months: 'Monate', dayOfWeek: 'Wochentag', daysOfWeek: 'Wochentage',
    year: 'Jahr', years: 'Jahre', listSeparator: ', ', listFinalSeparator: ' und ',
  },
});

CronDescriberU2Q.describeUnix('*/5 * * * *', { locale: 'de' }); // "Jede 5 Minuten"
```

The `CronLocale` and `CronLocaleJSON` types are exported for TypeScript users:

```typescript
import type { CronLocale, CronLocaleJSON } from 'cron-converter-u2q';
```

## Integrations

Because this package speaks both cron dialects, it pairs well with platforms whose schedulers expect one or the other.

### AWS EventBridge

[EventBridge Scheduler](https://docs.aws.amazon.com/scheduler/latest/UserGuide/schedule-types.html) accepts a Quartz-derived cron format: six fields (`minutes hours day-of-month month day-of-week year`), day-of-week numbered `1-7` with `1 = SUN`, the same "one of day-of-month / day-of-week must be `?`" rule, and `L`, `W`, `#` support. The only difference from Quartz is the missing seconds field — so convert, then drop the leading seconds:

```typescript
import { CronConverterU2Q } from 'cron-converter-u2q';

const quartz = CronConverterU2Q.unixToQuartz('0 9 * * 1-5'); // "0 0 9 ? * 2-6 *"
const eventbridge = quartz.split(' ').slice(1).join(' ');    // "0 9 ? * 2-6 *"
// Use as: cron(0 9 ? * 2-6 *)
```

> [!NOTE]
> `unixToQuartz` output only contains values, lists, ranges, steps, `*`, and `?` — all valid in EventBridge expressions — so this works for any valid Unix input.

### Spring

Spring applications meet both cron dialects:

* **`spring-boot-starter-quartz`** embeds the real Quartz scheduler, so `unixToQuartz` output can be used as-is.
* **`@Scheduled(cron = "...")`** uses Spring's `CronExpression`: six fields starting with seconds, but day-of-week is numbered `0-7` with `0` and `7` meaning Sunday — like Unix, not like Quartz. To migrate a Quartz expression into `@Scheduled`, convert to Unix first, then prepend the seconds field:

```typescript
import { CronConverterU2Q } from 'cron-converter-u2q';

const unix = CronConverterU2Q.quartzToUnix('0 0 12 ? * 2 *'); // "0 12 * * 1"
const scheduled = `0 ${unix}`;                                 // "0 0 12 * * 1"
```

## Feedback & contributing

Issues and pull requests are welcome. If something converts wrongly, describes
awkwardly, or blows up unexpectedly, open an issue — that's how this package
gets better. And if it saved you some pain, a star on GitHub helps other
people find it.

## License

This project is licensed under the [MIT License](LICENSE).
