# @fastkit/eslint-config-vue

## 1.0.1

### Patch Changes

- [#332](https://github.com/dadajam4/fastkit/pull/332) [`3763a46`](https://github.com/dadajam4/fastkit/commit/3763a468353c943f2ae2360b3b8baf9cd6ca6b15) Thanks [@dadajam4](https://github.com/dadajam4)! - Publish from GitHub Actions through npm trusted publishing

  **No functional change.** Releases are now authenticated by the GitHub Actions
  workflow that builds them instead of a long-lived npm token. Every package is
  released once so that npm can validate its new configuration.

- Updated dependencies [[`3763a46`](https://github.com/dadajam4/fastkit/commit/3763a468353c943f2ae2360b3b8baf9cd6ca6b15)]:
  - @fastkit/eslint-config@1.0.1

## 1.0.0

### Major Changes

- [#228](https://github.com/dadajam4/fastkit/pull/228) [`023bebd`](https://github.com/dadajam4/fastkit/commit/023bebd6352f4bb18e6944dc72d2fd52e233e411) Thanks [@dadajam4](https://github.com/dadajam4)! - Graduate from `0.x`

  Every remaining `0.x` package moves to `1.0.0`. **No functional change** -- this
  release only restates what these versions already meant.

  `0.x` was never an accurate label for most of them. The convention it carries is
  "anything may break at any time", and this repo has in practice been shipping
  breaking changes as minors to match. A caret also behaves differently there:
  `^0.18.4` excludes `0.19.0`, because on `0.x` a caret pins the minor rather than
  the major. That one difference sits behind three separate problems.

  **Duplicate copies in consumer installs.** Twenty-one of these packages are
  shared by two or more published packages -- `@fastkit/helpers` by 35,
  `@fastkit/tiny-logger` by 27, `@fastkit/vue-utils` by 18. When an application
  installs two fastkit packages from different release waves and a minor of a
  shared dependency falls between them, the declared ranges cannot both be
  satisfied and the package manager installs both copies. Nothing breaks -- none
  of the shared ones carry injection identity or meaningful module state -- but
  the bytes ship twice. On `1.x` a caret covers every minor, so the window closes.

  **Breaking changes that do not look like it.** A breaking change released as
  `0.19.0` reaches consumers through their existing caret as though it were
  additive, unless they happened to pin. From `1.0.0` on, a breaking change takes
  a major and says so.

  **Packages that cannot become peers.** Eight of these carry Vue injection
  identity: `vue-page`, `vue-form-control`, `vue-app-layout`, `vue-color-scheme`,
  `vue-i18n`, `vue-location`, `vue-stack` and `vue-scoped-loading`. Those are
  exactly the packages that may one day need to be declared as peers, so that an
  application and its host resolve the same copy. A `0.x` package cannot be:
  changesets forces a dependent to `major` whenever a peer's new version leaves
  the declared range, and on `0.x` every minor leaves it.
  `@fastkit/vite-plugin-vui` carried that exact scar -- of its first three majors,
  only `3.0.0` was one anybody intended ([#225](https://github.com/dadajam4/fastkit/issues/225)). See
  `docs/dependency-management.md`.

  **Nothing to migrate.** No API changes, no removals, no renames. Internal
  version ranges are rewritten by changesets. If you declare any of these
  directly, widen the range to `^1.0.0` when you next update; until then your
  existing `^0.x` range simply stops matching new releases, which is the ordinary
  way a major is opted into.

### Patch Changes

- Updated dependencies [[`023bebd`](https://github.com/dadajam4/fastkit/commit/023bebd6352f4bb18e6944dc72d2fd52e233e411)]:
  - @fastkit/eslint-config@1.0.0

## 0.15.3

### Patch Changes

- [#213](https://github.com/dadajam4/fastkit/pull/213) [`02ed660`](https://github.com/dadajam4/fastkit/commit/02ed660f4e06be90dceb2664d341d67f1136fe6e) Thanks [@dadajam4](https://github.com/dadajam4)! - Declare `engines.node` on the packages that run in Node

  None of these packages said which Node they needed, so a project on an older
  Node installed cleanly and failed later. `@fastkit/node-util` reaches
  `execa@10` (`engines: >=22`), and nothing in the chain up through
  `@fastkit/vite-plugin-vui` declared anything, so Node 20 builds died with:

  ```
  TypeError: TEXT_ENCODINGS.union is not a function
      at .../execa/lib/arguments/encoding-option.js:20
  ```

  `Set.prototype.union` is Node 22+ and `execa` calls it at import time. The
  failure surfaced only during the build and vui's generation step -- `tsc` and
  the tests passed -- so it showed up in CI and container images while a
  developer on a newer Node saw everything green.

  Each package now declares the highest floor its own shipped dependencies
  impose, so `npm`/`pnpm` report an unsupported engine at install time and
  `engine-strict` fails outright:

  | Floor       | Packages                                                                                                                                  |
  | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
  | `>=24.14.0` | `icon-font-gen`, `vite-kit`, `vite-plugin-vui` (`webfont@12.5.0`)                                                                         |
  | `>=22.18.0` | `plugboy` and its four plugins (`@tsdown/css`, `unplugin-vue-jsx`)                                                                        |
  | `>=22.12.0` | `stylelint-config-vue` (`postcss-html`)                                                                                                   |
  | `>=22.0.0`  | `node-util`, `nodepack`, `color-scheme-gen`, `media-match-gen`, `vui` (`execa@10`); `cookies`, `vue-page`, `vot`, `vot-i18n` (`cookie@2`) |
  | `>=20.19.0` | `eslint-config`, `eslint-config-vue`, `stylelint-config`, `sprite-images`, `ts-tiny-meta`, `vue-tiny-meta`                                |
  | `>=18.0.0`  | `hashed-sync` (`imagemin`)                                                                                                                |

  Note that `@fastkit/vite-plugin-vui` requires **Node 24.14**, not 22: its
  `webfont` dependency does. Nothing here changes what any package needs at run
  time -- these floors were already in force, just undeclared.

  Browser-only packages are left alone even where a transitive dependency has a
  floor: `@fastkit/vui-wysiwyg` inherits one from `@fastkit/vui`, but runs no
  Node code of its own. Optional peers do not contribute a floor, since they are
  reachable only through an opt-in subpath.

  `pnpm audit:deps` now recomputes every floor and fails when a declaration is
  missing or undershoots, so a future dependency bump cannot quietly reintroduce
  the gap. The policy is written up in `docs/dependency-management.md`.

- Updated dependencies [[`02ed660`](https://github.com/dadajam4/fastkit/commit/02ed660f4e06be90dceb2664d341d67f1136fe6e)]:
  - @fastkit/eslint-config@0.17.2

## 0.15.2

### Patch Changes

- [#175](https://github.com/dadajam4/fastkit/pull/175) [`05d8bb4`](https://github.com/dadajam4/fastkit/commit/05d8bb4385811b677e323d2137a6d0e8a65186c5) Thanks [@dadajam4](https://github.com/dadajam4)! - Rebuild with the updated toolchain. No functional changes.

  `tsdown` moved from 0.22.3 to 0.22.14 (and with it rolldown from 1.1.3 to 1.2.0), which changes the emitted output even for packages whose sources are untouched — rolldown hoists some expressions into local bindings, and declaration printing differs in where it wraps lines. Comparing every `dist` file against `main`, built twice per side to filter out the known non-reproducible declaration output, 56 packages differ across 59 `.d.mts`, 26 `.map`, 18 `.mjs` and 1 `.css` file, all of them incidental.

  A few packages here also carry a refreshed dependency range — `fs-extra` 11.4.0, `typescript-eslint` 8.65.0, `eslint-plugin-vue` 10.10.0, `@vanilla-extract/rollup-plugin` 1.5.4. Each stays within the major the previous range already allowed, so resolution does not change for anyone; the declarations are just brought back in line.

  These are published together so the incidental output differences are versioned explicitly, rather than riding along unannounced in whatever release happens to touch these packages next.

- Updated dependencies [[`05d8bb4`](https://github.com/dadajam4/fastkit/commit/05d8bb4385811b677e323d2137a6d0e8a65186c5)]:
  - @fastkit/eslint-config@0.17.1

## 0.15.1

### Patch Changes

- [`a738f71`](https://github.com/dadajam4/fastkit/commit/a738f7183415b73c5de85925cbd9550ab83a461a) Thanks [@dadajam4](https://github.com/dadajam4)! - Document the formatting stance and add usage docs; clean up how the Vue config disables formatting.

  Both configs turn off ESLint's formatting rules (via `eslint-config-prettier`) and do **not** run any formatter — pick and run your own on your side (Prettier via CLI/editor, dprint, Biome, or `eslint-plugin-prettier` if you want to format through ESLint). The READMEs now cover installation, flat-config usage, and this stance.

  Migration: no action needed for most setups. `@fastkit/eslint-config-vue` now disables formatting with `eslint-config-prettier/flat` instead of `@vue/eslint-config-prettier/skip-formatting`. Behavior is unchanged — `eslint-plugin-vue`'s formatting rules are still turned off — but it is no longer Prettier-specific (`skip-formatting` also forced `prettier/prettier` off), and the `@vue/eslint-config-prettier` dependency is dropped in favor of `eslint-config-prettier`.

- Updated dependencies [[`dbc6fd1`](https://github.com/dadajam4/fastkit/commit/dbc6fd13195bed3206dbe1f28898ceef47fe2d75), [`a738f71`](https://github.com/dadajam4/fastkit/commit/a738f7183415b73c5de85925cbd9550ab83a461a), [`bc06d47`](https://github.com/dadajam4/fastkit/commit/bc06d4726601129763f19c53271169258df3ff89)]:
  - @fastkit/eslint-config@0.17.0

## 0.15.0

### Minor Changes

- Release accompanying the plugboy bundler migration (tsup → tsdown).

  No API changes are intended for this package. The minor bump exists because the package is rebuilt with the new bundler (tsdown / rolldown), and is published together so any incidental output differences are versioned explicitly.

### Patch Changes

- [`25602cb`](https://github.com/dadajam4/fastkit/commit/25602cbe1493cbeb10456b8b0e7680983d9e2ed7) Thanks [@dadajam4](https://github.com/dadajam4)! - Update dependencies and apply the associated fixes.

- Updated dependencies [[`25602cb`](https://github.com/dadajam4/fastkit/commit/25602cbe1493cbeb10456b8b0e7680983d9e2ed7)]:
  - @fastkit/eslint-config@0.16.0

## 0.14.2-next.0

### Patch Changes

- Update dependencies and apply the associated fixes.

- Updated dependencies []:
  - @fastkit/eslint-config@0.15.1-next.0

## 0.14.1

### Patch Changes

- Updated dependencies []:
  - @fastkit/eslint-config@0.15.0

## 0.14.0

### Minor Changes

- Updated ESLint to v9 and migrated to the flat configuration, making adjustments to the rules accordingly.

### Patch Changes

- Updated dependencies []:
  - @fastkit/eslint-config@0.14.0

## 0.13.12

### Patch Changes

- Dependency updates only.

- Updated dependencies []:
  - @fastkit/eslint-config@0.13.8

## 0.13.11

### Patch Changes

- Updated dependencies only.

## 0.13.10

### Patch Changes

- Updated major dependencies.

- Updated dependencies []:
  - @fastkit/eslint-config@0.13.7

## 0.13.9

### Patch Changes

- Updated major packages and tightened rules slightly.

- Updated dependencies []:
  - @fastkit/eslint-config@0.13.6

## 0.13.8

### Patch Changes

- Updated dependencies [[`48c41ec`](https://github.com/dadajam4/fastkit/commit/48c41ecfe5bea16ce5cd8375829ef1058459a82c)]:
  - @fastkit/eslint-config@0.13.5

## 0.13.7

### Patch Changes

- [#124](https://github.com/dadajam4/fastkit/pull/124) [`57e8b39`](https://github.com/dadajam4/fastkit/commit/57e8b396b97f168f57bbcf4c0e6e571bc2793813) Thanks [@dadajam4](https://github.com/dadajam4)! - Fixed conflict between Vue formatting warnings and Prettier rules.

## 0.13.6

### Patch Changes

- [#122](https://github.com/dadajam4/fastkit/pull/122) [`d0c96fa`](https://github.com/dadajam4/fastkit/commit/d0c96faf96b6c91bcb8bc0b1ca9d22fc8ede303e) Thanks [@dadajam4](https://github.com/dadajam4)! - Update major and non-major packages

- Updated dependencies [[`d0c96fa`](https://github.com/dadajam4/fastkit/commit/d0c96faf96b6c91bcb8bc0b1ca9d22fc8ede303e)]:
  - @fastkit/eslint-config@0.13.4

## 0.13.5

### Patch Changes

- Updated dependencies [[`5b881b9`](https://github.com/dadajam4/fastkit/commit/5b881b94ce1852c12cc3c8f6954564d5235cba4d)]:
  - @fastkit/eslint-config@0.13.3

## 0.13.4

### Patch Changes

- [#114](https://github.com/dadajam4/fastkit/pull/114) [`bfcaa9e`](https://github.com/dadajam4/fastkit/commit/bfcaa9e05cce7e60b2826847f4c710313b626d56) Thanks [@dadajam4](https://github.com/dadajam4)! - Fixed vue extension files not being parsed correctly.

## 0.13.3

### Patch Changes

- [#39](https://github.com/dadajam4/fastkit/pull/39) [`40ee82f`](https://github.com/dadajam4/fastkit/commit/40ee82f4501b88e44ad9b67918df2237298493a0) Thanks [@dadajam4](https://github.com/dadajam4)! - Dependencies have been updated.

- Updated dependencies [[`40ee82f`](https://github.com/dadajam4/fastkit/commit/40ee82f4501b88e44ad9b67918df2237298493a0)]:
  - @fastkit/eslint-config@0.13.2

## 0.13.2

### Patch Changes

- [#35](https://github.com/dadajam4/fastkit/pull/35) [`2a176c2`](https://github.com/dadajam4/fastkit/commit/2a176c2367e968a5905b61a494cf2a782dd32ad0) Thanks [@dadajam4](https://github.com/dadajam4)! - Fixed a rule that conflicts with prettire to ensure proper linting.

## 0.13.1

### Patch Changes

- [#27](https://github.com/dadajam4/fastkit/pull/27) [`ce5299f8`](https://github.com/dadajam4/fastkit/commit/ce5299f895d6ff4b51e5d97253b745e1d3069d9b) Thanks [@dadajam4](https://github.com/dadajam4)! - Fixed Vue template lint not working properly.

- Updated dependencies [[`ce5299f8`](https://github.com/dadajam4/fastkit/commit/ce5299f895d6ff4b51e5d97253b745e1d3069d9b)]:
  - @fastkit/eslint-config@0.13.1

## 0.13.0

### Minor Changes

- First Release in Repository Migration.
