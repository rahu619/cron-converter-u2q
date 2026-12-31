# unix-to-quartz

Unix to Quartz cron conversion, in both directions — plus validation,
plain-English descriptions and next-run computation. Zero runtime dependencies
in the core library.

**This is [cron-converter-u2q](https://www.npmjs.com/package/cron-converter-u2q)
under a second name.** Same author, same repository, same code, same releases.
The package is published under this name because people search for the task —
"unix to quartz" — and the canonical name, which predates it, doesn't contain
the word `quartz`. Whichever name you install, you are importing the same
module:

```js
// identical exports, identical behaviour
import { CronConverterU2Q } from 'unix-to-quartz';
import { CronConverterU2Q } from 'cron-converter-u2q';
```

The only difference is that `unix-to-quartz` is a thin wrapper: it depends on
`cron-converter-u2q` and re-exports it unchanged. If you care about a literal
zero-dependency install graph, install `cron-converter-u2q`.

## Install

```bash
npm install unix-to-quartz
```

## Use

```typescript
import {
  CronConverterU2Q,
  CronValidatorU2Q,
  CronDescriberU2Q,
  getNextRuns,
} from 'unix-to-quartz';

CronConverterU2Q.unixToQuartz('0 9 * * 1-5'); // "0 0 9 ? * 2-6 *"
CronConverterU2Q.quartzToUnix('0 0 12 ? * 2 *'); // "0 12 * * 1"

CronValidatorU2Q.isValidUnix('60 * * * *'); // false — there is no minute 60

CronDescriberU2Q.describeUnix('30 9 * * 1-5'); // "At 9:30 AM from Monday to Friday"

getNextRuns('*/15 * * * *', 3); // next 3 run times as Date[]
```

The full API — the CLI, custom locales, previous-run times, timezone options
and the complete matrix of what survives each conversion direction — is
documented in the
[canonical README](https://github.com/rahu619/cron-converter-u2q#readme). This
wrapper adds nothing to it and changes nothing in it, so that README is the
reference for this package too.

Two things worth knowing before you reach for it:

- Quartz allows `L`, `W`, `LW`, `L-n` and `#` in the day fields; Unix has no
  equivalent tokens. `quartzToUnix` throws rather than quietly reinterpreting
  such an expression, so a schedule can't change frequency on the way through.
- Unix has no seconds field, so `quartzToUnix` requires the Quartz second field
  to be `0`. `30 0 12 ? * 2 *` is rejected on purpose.

## Trying it without installing

The [web playground](https://rahu619.github.io/cron-converter-u2q/) runs this
same library in the browser, and the CLI works straight from npm under the
canonical package name:

```bash
npx cron-converter-u2q "0 9 * * 1-5"
```

## Versioning

The wrapper's major and minor track the `cron-converter-u2q` version it
depends on (`unix-to-quartz` 1.x depends on `cron-converter-u2q` ^2.1.0). Its
own patch releases only ever change the dependency range or this README. Report
issues and star the canonical repository:
[rahu619/cron-converter-u2q](https://github.com/rahu619/cron-converter-u2q).

## License

MIT — see [cron-converter-u2q](https://www.npmjs.com/package/cron-converter-u2q).
