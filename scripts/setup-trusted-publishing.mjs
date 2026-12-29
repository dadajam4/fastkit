// Registers this repository's release workflow as the npm trusted publisher of
// the published packages, so that GitHub Actions can publish without a token.
//
// Run it through the package.json script, which supplies an npm that has
// `npm trust` (>= 11.15), after `npm login`:
//
//   pnpm setup:trusted-publishing                     # every published package
//   pnpm setup:trusted-publishing @fastkit/vui ...    # only the named ones
//   pnpm setup:trusted-publishing --dry-run           # print the commands
//
// Do not run it ahead of time: a new configuration expires unless the package is
// published through it within 2 days. See docs/release.md.

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PACKAGES_DIR = path.join(ROOT, 'packages');
const REPOSITORY = 'dadajam4/fastkit';
const WORKFLOW_FILE = 'release.yml';
/** npm recommends a pause between calls to avoid rate limiting. */
const INTERVAL_MS = 2000;

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const requested = args.filter((arg) => arg !== '--dry-run' && arg !== '--');

const published = fs
  .readdirSync(PACKAGES_DIR)
  .map((dir) => path.join(PACKAGES_DIR, dir, 'package.json'))
  .filter((file) => fs.existsSync(file))
  .map((file) => JSON.parse(fs.readFileSync(file, 'utf8')))
  .filter((pkg) => !pkg.private)
  .map((pkg) => pkg.name)
  .sort();

const unknown = requested.filter((name) => !published.includes(name));
if (unknown.length) {
  console.error(`Not a published package: ${unknown.join(', ')}`);
  process.exit(1);
}

const targets = requested.length ? requested : published;

const trustArgs = (name) => [
  'trust',
  'github',
  name,
  '--repo',
  REPOSITORY,
  '--file',
  WORKFLOW_FILE,
  '--allow-publish',
  '--yes',
];

if (dryRun) {
  for (const name of targets) console.log(`npm ${trustArgs(name).join(' ')}`);
  console.log(`\n${targets.length} package(s). Nothing was changed.`);
  process.exit(0);
}

if (spawnSync('npm', ['whoami'], { stdio: 'ignore' }).status !== 0) {
  console.error('Not logged in to npm. Run `npm login` first.');
  process.exit(1);
}

const failed = [];
for (const [index, name] of targets.entries()) {
  if (index > 0) {
    await new Promise((resolve) => {
      setTimeout(resolve, INTERVAL_MS);
    });
  }
  console.log(`\n[${index + 1}/${targets.length}] ${name}`);
  // Inherit stdio: npm prompts for two-factor authentication
  const { status } = spawnSync('npm', trustArgs(name), { stdio: 'inherit' });
  if (status !== 0) {
    failed.push(name);
    if (index === 0) {
      console.error('\nThe first package failed, so the rest were not tried.');
      process.exit(1);
    }
  }
}

console.log(
  `\nRegistered ${targets.length - failed.length}/${targets.length}.`,
);
if (failed.length) {
  console.error(
    `Failed. To retry:\n  pnpm setup:trusted-publishing ${failed.join(' ')}`,
  );
  process.exit(1);
}
