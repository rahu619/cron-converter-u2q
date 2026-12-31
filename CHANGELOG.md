# Changelog

All notable changes to **cron-converter-u2q** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

> This changelog was introduced retroactively with 1.7.0. Entries for earlier
> releases are reconstructed from the git history and npm publish dates.

## [Unreleased]

### Added

- **`unix-to-quartz`**, a search-friendly alias package under
  `alias/unix-to-quartz/`. It re-exports this library unchanged and depends on
  it rather than duplicating any code, so both names stay in lockstep from one
  repository. Published on its own with `npm publish` from that directory.
- `docs/launch-article-draft.md` is tracked now that `docs` has left
  `.gitignore`, and is marked ready to publish.

### Changed

- The package `description` opens with "Unix to Quartz cron converter", and
  `unix-to-quartz`, `unix2quartz` and `quartz-converter` joined `keywords`.
  npm reads both from the published manifest, so the listing only picks this up
  on the next release.

## [2.1.0] - 2026-12-31

### Added

- A [web playground](https://rahu619.github.io/cron-converter-u2q/) for the
  converter — type an expression, see the other dialect, the plain-English
  description and the next runs, without installing anything. Built from the
  published package rather than a second implementation, and deployed by
  `.github/workflows/pages.yml`. Not part of the npm tarball; it lives in
  `web/` with its own `package.json`.

### Fixed

- **ESM entry point.** `import 'cron-converter-u2q'` failed with
  `ERR_MODULE_NOT_FOUND`: the ESM build emitted extensionless relative imports
  and had no `lib/esm/package.json` marking it `"type": "module"`, so it only
  ever resolved inside a bundler. `require()` was unaffected, which is why the
  README could claim ESM support while Node itself said otherwise.
- `npm run lint` covered only `src/*/*.ts`. npm scripts run under `sh`, which
  does not expand `**`, so every top-level source file — `converter.ts`,
  `next-runs.ts`, and the rest — was silently skipped, in CI too. It now lints
  all of `src/` and fails on warnings; `npm run lint:fix` keeps the repairing
  behaviour the old script had.
- Descriptions for `L-<n>` were split on the dash and read as a range
  (`"At midnight from last day to 3rd"`), which also left the
  `daysBeforeLastDay` token unreachable for every locale. A range inside a step
  printed verbatim (`"starting from 8-17"`), and a minute step followed by an
  hour clause capitalised mid-sentence (`"Every 5 minutes At 9:00 AM"`).
- The published tarball contained `lib/locales/es.js` with no matching source
  and no registration: `getLocale('es')` threw while 3.5 kB of Spanish shipped
  along with it.

### Changed

- `npm run build` deletes `lib/` before compiling, so build output whose source
  is gone cannot survive a rebuild, and ends with `scripts/verify-build.js`,
  which loads both entry points out of `lib/` — the one class of bug jest can't
  see, because it runs the TypeScript sources rather than the artifacts.
- Relative imports in `src/` carry the `.js` extension now; that is what makes
  the ESM build valid Node ESM.
- README: the `npx` examples name the package again (`npx cron-u2q` 404s — 2.0.0
  renamed the binary, not the package), the
  `describeQuartz('0 0 12 ? * 2#1 *')` output is corrected, the
  day-of-month-*and*-day-of-week throw and `unixToQuartz`'s year argument are
  documented, the web playground is linked, and the two locale sections are
  merged into one.
- `types/index.d.ts` is gone. It was hand-written against the 1.x API;
  `lib/index.d.ts` is generated and is the only type surface.

## [2.0.0] - 2026-08-20

### Changed

- **Breaking:** the CLI binary was renamed from `cron-converter-u2q` to
  `cron-u2q`. Scripts and CI that invoke the old command name need to be
  updated; the library API is unchanged.
- README rewritten in a warmer, example-first voice; the flow diagram now
  shows where each cron dialect lives (crontab/CI vs Spring/Quartz/
  EventBridge) and how to try the CLI with `npx`.

### Fixed

- Quick Start example now imports `getNextRuns` before using it.
- Compatibility table no longer contradicts the documented timezone support
  in `getNextRuns` / `getPreviousRuns`.

## [1.7.0] - 2026-08-19

### Fixed

- Day-of-week conversion for ranges and steps that reach Sunday through the
  `7` alias.
- Quartz `?` placement — exactly one of day-of-month / day-of-week is emitted
  as `?`, as the Quartz spec requires.
- Next-run scanning accuracy around edge dates.

## [1.6.0] - 2026-07-09

### Added

- Locale support: `registerLocale`, `loadLocale`, and the `CronLocale` /
  `CronLocaleJSON` contracts, with English (`en`) as the built-in locale.
- `getPreviousRuns` for enumerating past run times.
- `locale` and `timezone` options for run-time computation.

## [1.5.0] - 2026-07-09

### Added

- `getNextRuns` for enumerating upcoming run times of an expression.

## [1.4.0] - 2026-07-09

### Added

- `CronDescriberU2Q`: human-readable descriptions for Unix and Quartz
  expressions.

## [1.3.3] - 2026-06-30

### Fixed

- `types` path in `package.json` now points into `lib/`.

## [1.3.2] - 2026-06-30

### Added

- Optional trailing `year` field support.
- Whitespace-tolerant parsing.
- Day-of-week deduplication and validation for mutually exclusive
  day-of-month / day-of-week values.

## [1.3.1] - 2026-06-30

### Changed

- Package is now published unscoped as `cron-converter-u2q`.

## [1.3.0] - 2026-06-30

### Added

- `CronValidatorU2Q`: expression validation with field-level errors.
- Initial human-readable description support.

## [1.2.2] and earlier

- Bidirectional Unix ⇄ Quartz conversion, including `L`, `W`, `#` handling,
  advanced day-of-week support, and spec-conformance fixes. See the git
  history (tags `0.1.14` – `1.2.2`) for details.
