// Runs at the end of `npm run build`. Jest executes the TypeScript sources
// through ts-jest, so neither entry point in lib/ is ever loaded by the test
// suite — a build that no consumer can import still tests green.
'use strict';

const { existsSync, readFileSync } = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const root = path.join(__dirname, '..');
const esmMarker = path.join(root, 'lib', 'esm', 'package.json');
const PUBLIC_API = [
  'CronConverterU2Q',
  'CronValidatorU2Q',
  'CronDescriberU2Q',
  'getNextRuns',
  'getPreviousRuns',
  'loadLocale',
  'registerLocale',
  'getLocale',
  'en',
];

function fail(message) {
  console.error(`Build check failed: ${message}`);
  process.exit(1);
}

function checkApi(name, mod) {
  for (const symbol of PUBLIC_API) {
    if (mod[symbol] === undefined) {
      fail(`the ${name} build does not export ${symbol}`);
    }
  }
  if (mod.CronConverterU2Q.unixToQuartz('@daily') !== '0 0 0 * * ? *') {
    fail(`the ${name} build converted @daily incorrectly`);
  }
}

async function main() {
  // Without this marker Node parses lib/esm/*.js as CommonJS, and without .js
  // specifiers in the emitted imports Node ESM cannot resolve them at all.
  if (!existsSync(esmMarker)) {
    fail('lib/esm/package.json is missing, so Node loads the ESM build as CommonJS');
  }
  if (JSON.parse(readFileSync(esmMarker, 'utf-8')).type !== 'module') {
    fail('lib/esm/package.json must set "type": "module"');
  }

  checkApi('CommonJS', require(path.join(root, 'lib', 'index.js')));
  checkApi('ESM', await import(pathToFileURL(path.join(root, 'lib', 'esm', 'index.js')).href));

  console.log('build check: CommonJS and ESM entry points both load');
}

main().catch((error) => fail(error.message));
