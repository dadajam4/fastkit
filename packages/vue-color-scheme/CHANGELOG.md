# @fastkit/vue-color-scheme

## 1.0.2

### Patch Changes

- [#332](https://github.com/dadajam4/fastkit/pull/332) [`3763a46`](https://github.com/dadajam4/fastkit/commit/3763a468353c943f2ae2360b3b8baf9cd6ca6b15) Thanks [@dadajam4](https://github.com/dadajam4)! - Publish from GitHub Actions through npm trusted publishing

  **No functional change.** Releases are now authenticated by the GitHub Actions
  workflow that builds them instead of a long-lived npm token. Every package is
  released once so that npm can validate its new configuration.

- Updated dependencies [[`3763a46`](https://github.com/dadajam4/fastkit/commit/3763a468353c943f2ae2360b3b8baf9cd6ca6b15)]:
  - @fastkit/tiny-logger@1.1.1
  - @fastkit/vue-utils@1.0.1

## 1.0.1

### Patch Changes

- [#243](https://github.com/dadajam4/fastkit/pull/243) [`6195a84`](https://github.com/dadajam4/fastkit/commit/6195a846e39cd9bf81a50040a22557f02cf6389e) Thanks [@dadajam4](https://github.com/dadajam4)! - Stop the DTS type-preserve step from emitting a duplicate import.

  When a declaration file already imported the names it needed, plugboy added a second import of the same module anyway, binding each name twice:

  ```ts
  import { ThemeName, PaletteName, ScopeName, ColorVariant } from '@fastkit/color-scheme';
  import { ColorSchemeInfo, ..., ColorVariant, ColorVariant as ColorVariant$1, ... } from "@fastkit/color-scheme";
  ```

  Consumers type-checking with `skipLibCheck: false` got `TS2300: Duplicate identifier` for every name. It reproduced in `@fastkit/vue-color-scheme` (8 errors) and `@fastkit/vui` (6), and surfaced in anything depending on them — `@fastkit/vue-loading`, `@fastkit/vui-wysiwyg` and `@fastkit/vite-plugin-vui`.

  The step looked for an existing import with a single-quoted specifier, while the declaration bundler emits double-quoted ones, so it never found the statement it was supposed to merge into. It now matches either quote style, merges into the existing statement keeping its quoting, and treats a name as already available when _any_ import in the file binds it — `ScopeName` reaches `@fastkit/vui` through both `@fastkit/color-scheme` and `@fastkit/vue-color-scheme`, so importing it again collided even though the modules differ.

  `@fastkit/vue-color-scheme` and `@fastkit/vui` are released with it so the corrected declarations reach consumers; their emitted API is otherwise unchanged.

- Updated dependencies [[`e9da85f`](https://github.com/dadajam4/fastkit/commit/e9da85f5a48cfb0d63459144262f77d62775e980)]:
  - @fastkit/tiny-logger@1.1.0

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
  - @fastkit/tiny-logger@1.0.0
  - @fastkit/vue-utils@1.0.0

## 0.19.0

### Minor Changes

- [#196](https://github.com/dadajam4/fastkit/pull/196) [`2fcdd66`](https://github.com/dadajam4/fastkit/commit/2fcdd6634e2583235f710074adf1c0cb648a9099) Thanks [@dadajam4](https://github.com/dadajam4)! - Declare `@fastkit/color-scheme` as a peer dependency instead of a dependency.

  This package re-exposes `ThemeName`, `PaletteName`, `ScopeName` and `ColorVariant` in its published types, and a project's generated color-scheme info augments `@fastkit/color-scheme` to replace those placeholders with its real scheme. A module augmentation only applies to the copy it resolves, so the project and this package have to resolve the same one; as a `dependency` a version skew silently produced two copies and the customized types were lost.

  The README already told you to install `@fastkit/color-scheme` alongside this package; the manifest now says the same thing.

- [#199](https://github.com/dadajam4/fastkit/pull/199) [`a879812`](https://github.com/dadajam4/fastkit/commit/a8798127ed358898d3e7315d54fff9f6d61e5838) Thanks [@dadajam4](https://github.com/dadajam4)! - Re-export `ThemeSettings`, `PaletteSettings`, `ScopeSettings`, `ColorVariantSettings` and `ColorSchemeInfo` from `@fastkit/color-scheme`.

  Only the derived names (`ThemeName`, `PaletteName`, `ScopeName`, `ColorVariant`) were re-exported, so the four interfaces they are computed from were not reachable through this package — nor through anything built on it.

  That mattered because those interfaces are the augmentation anchors. A project's generated color-scheme definition adds its real theme, palette, scope and variant names to them. TypeScript resolves an augmentation target through a re-export to the interface it aliases, so a kit that re-exports these can be named as the augmentation target itself, and the augmentation still lands on the declarations `@fastkit/color-scheme` owns. Without the re-export, `declare module` against that kit silently creates a _new_ interface, the derived names keep their placeholders, and the consumer sees `TS2322: Type '"primary"' is not assignable to type '"__ScopeName__"'` pointing at code that is fine.

  `ColorSchemeInfo` is included because the generated info file's own types are written against it.

### Patch Changes

- Updated dependencies []:
  - @fastkit/tiny-logger@0.16.3
  - @fastkit/vue-utils@0.18.4

## 0.18.3

### Patch Changes

- [#175](https://github.com/dadajam4/fastkit/pull/175) [`05d8bb4`](https://github.com/dadajam4/fastkit/commit/05d8bb4385811b677e323d2137a6d0e8a65186c5) Thanks [@dadajam4](https://github.com/dadajam4)! - Rebuild with the updated toolchain. No functional changes.

  `tsdown` moved from 0.22.3 to 0.22.14 (and with it rolldown from 1.1.3 to 1.2.0), which changes the emitted output even for packages whose sources are untouched — rolldown hoists some expressions into local bindings, and declaration printing differs in where it wraps lines. Comparing every `dist` file against `main`, built twice per side to filter out the known non-reproducible declaration output, 56 packages differ across 59 `.d.mts`, 26 `.map`, 18 `.mjs` and 1 `.css` file, all of them incidental.

  A few packages here also carry a refreshed dependency range — `fs-extra` 11.4.0, `typescript-eslint` 8.65.0, `eslint-plugin-vue` 10.10.0, `@vanilla-extract/rollup-plugin` 1.5.4. Each stays within the major the previous range already allowed, so resolution does not change for anyone; the declarations are just brought back in line.

  These are published together so the incidental output differences are versioned explicitly, rather than riding along unannounced in whatever release happens to touch these packages next.

- Updated dependencies [[`05d8bb4`](https://github.com/dadajam4/fastkit/commit/05d8bb4385811b677e323d2137a6d0e8a65186c5)]:
  - @fastkit/color-scheme@2.2.3
  - @fastkit/tiny-logger@0.16.2
  - @fastkit/vue-utils@0.18.3

## 0.18.2

### Patch Changes

- [#166](https://github.com/dadajam4/fastkit/pull/166) [`88d561b`](https://github.com/dadajam4/fastkit/commit/88d561be563b26a9b1347f97b3eb9c21a3ef8730) Thanks [@dadajam4](https://github.com/dadajam4)! - Fix peer dependency ranges that had drifted behind the versions actually built against.

  - `vue-router`: widen the peer range from `^4.4.0` to `^4.4.0 || ^5.0.0` across the packages that declare it. Development moved to `vue-router@5.1.0`, but the peer range still only allowed the v4 major, which excluded v5 for consumers and pulled a stale `vue-router@4.6.4` into the lockfile via `@fastkit/vui-wysiwyg`. Both majors are now supported.
  - `@unhead/vue` (`@fastkit/vue-color-scheme`): bump the peer range from `^1.8.0` to `^3.0.0` to match the `3.1.3` version used in development. The previous range was two majors behind and emitted spurious peer warnings.

- Updated dependencies [[`88d561b`](https://github.com/dadajam4/fastkit/commit/88d561be563b26a9b1347f97b3eb9c21a3ef8730)]:
  - @fastkit/vue-utils@0.18.2

## 0.18.1

### Patch Changes

- [`d63b1af`](https://github.com/dadajam4/fastkit/commit/d63b1af8bf1bb131590ff540af82428cc60aeb7e) Thanks [@dadajam4](https://github.com/dadajam4)! - Strip the dangling `//# sourceMappingURL=*.d.mts.map` comment from emitted declaration files.

  tsdown (rolldown) appends this comment to every `.d.(m)ts` it emits but does not emit the referenced declaration map, so consumers' editors/build tools fail to resolve it. plugboy now removes the comment during build — but only when the referenced map is genuinely absent, so it becomes a no-op automatically if a future tsdown starts emitting real declaration maps.

  Every package in this monorepo is built by plugboy, so this patch re-publishes them all with declaration files that no longer point at a missing map.

- Updated dependencies [[`d63b1af`](https://github.com/dadajam4/fastkit/commit/d63b1af8bf1bb131590ff540af82428cc60aeb7e)]:
  - @fastkit/color-scheme@2.2.1
  - @fastkit/tiny-logger@0.16.1
  - @fastkit/vue-utils@0.18.1

## 0.18.0

### Minor Changes

- [`b824e71`](https://github.com/dadajam4/fastkit/commit/b824e7136b57649d7958e257c21e8704267380e6) Thanks [@dadajam4](https://github.com/dadajam4)! - Release due to package bundler change. No functional changes included.

- Release accompanying the plugboy bundler migration (tsup → tsdown).

  No API changes are intended for this package. The minor bump exists because the package is rebuilt with the new bundler (tsdown / rolldown), and is published together so any incidental output differences are versioned explicitly.

### Patch Changes

- [`25602cb`](https://github.com/dadajam4/fastkit/commit/25602cbe1493cbeb10456b8b0e7680983d9e2ed7) Thanks [@dadajam4](https://github.com/dadajam4)! - Update dependencies and apply the associated fixes.

- Updated dependencies [[`b824e71`](https://github.com/dadajam4/fastkit/commit/b824e7136b57649d7958e257c21e8704267380e6), [`25602cb`](https://github.com/dadajam4/fastkit/commit/25602cbe1493cbeb10456b8b0e7680983d9e2ed7)]:
  - @fastkit/color-scheme@2.2.0
  - @fastkit/tiny-logger@0.16.0
  - @fastkit/vue-utils@0.18.0

## 0.18.0-next.1

### Patch Changes

- Update dependencies and apply the associated fixes.

- Updated dependencies []:
  - @fastkit/color-scheme@2.2.0-next.1
  - @fastkit/tiny-logger@0.16.0-next.1
  - @fastkit/vue-utils@0.18.0-next.1

## 0.18.0-next.0

### Minor Changes

- Release due to package bundler change. No functional changes included.

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme@3.0.0-next.0
  - @fastkit/tiny-logger@0.16.0-next.0
  - @fastkit/vue-utils@0.18.0-next.0

## 0.17.0

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.17.0

## 0.16.0

### Minor Changes

- Updated major dependencies.

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.16.0
  - @fastkit/tiny-logger@0.15.0
  - @fastkit/color-scheme@3.0.0

## 0.15.16

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.13

## 0.15.15

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.12

## 0.15.14

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.11

## 0.15.13

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.10

## 0.15.12

### Patch Changes

- Dependency updates only.

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.9
  - @fastkit/color-scheme@2.0.10
  - @fastkit/tiny-logger@0.14.5

## 0.15.11

### Patch Changes

- Updated dependencies.

- Updated dependencies []:
  - @fastkit/color-scheme@2.0.9
  - @fastkit/vue-utils@0.15.8

## 0.15.10

### Patch Changes

- Updated dependencies.

- Updated dependencies []:
  - @fastkit/color-scheme@2.0.8

## 0.15.9

### Patch Changes

- Updated dependencies only.

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.7
  - @fastkit/color-scheme@2.0.7

## 0.15.8

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.6

## 0.15.7

### Patch Changes

- Updated dependencies []:
  - @fastkit/tiny-logger@0.14.4
  - @fastkit/vue-utils@0.15.5
  - @fastkit/color-scheme@2.0.6

## 0.15.6

### Patch Changes

- Updated dependencies []:
  - @fastkit/tiny-logger@0.14.3
  - @fastkit/vue-utils@0.15.4
  - @fastkit/color-scheme@2.0.5

## 0.15.5

### Patch Changes

- Updated dependencies []:
  - @fastkit/tiny-logger@0.14.2
  - @fastkit/vue-utils@0.15.3
  - @fastkit/color-scheme@2.0.4

## 0.15.4

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.2

## 0.15.3

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme@2.0.3

## 0.15.2

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme@2.0.2

## 0.15.1

### Patch Changes

- Reverted the removal of the `main` field that was introduced in the previous release and restored support for the old `moduleResolution`.

- Updated dependencies []:
  - @fastkit/color-scheme@2.0.1
  - @fastkit/tiny-logger@0.14.1
  - @fastkit/vue-utils@0.15.1

## 0.15.0

### Minor Changes

- This release includes no functional changes, but it contains the following important updates:
  - Now adheres to ES Modules and the latest TypeScript standards, and the output for the `main` field and `typesVersions` is no longer generated.

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme@2.0.0
  - @fastkit/tiny-logger@0.14.0
  - @fastkit/vue-utils@0.15.0

## 0.14.19

### Patch Changes

- Refactored internal implementation due to a review of ESLint rules, with no changes to the specifications.

- Updated dependencies []:
  - @fastkit/color-scheme@1.0.15
  - @fastkit/vue-utils@0.14.17
  - @fastkit/tiny-logger@0.13.8

## 0.14.18

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.16

## 0.14.17

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.15

## 0.14.16

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.14

## 0.14.15

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.13

## 0.14.14

### Patch Changes

- Updated dependencies []:
  - @fastkit/tiny-logger@0.13.7
  - @fastkit/vue-utils@0.14.12
  - @fastkit/color-scheme@1.0.14

## 0.14.13

### Patch Changes

- Updated dependencies []:
  - @fastkit/tiny-logger@0.13.6
  - @fastkit/vue-utils@0.14.11
  - @fastkit/color-scheme@1.0.13

## 0.14.12

### Patch Changes

- Updated dependencies []:
  - @fastkit/tiny-logger@0.13.5
  - @fastkit/vue-utils@0.14.10
  - @fastkit/color-scheme@1.0.12

## 0.14.11

### Patch Changes

- Updated dependencies []:
  - @fastkit/tiny-logger@0.13.4
  - @fastkit/vue-utils@0.14.9
  - @fastkit/color-scheme@1.0.11

## 0.14.10

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.8

## 0.14.9

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.7

## 0.14.8

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.6

## 0.14.7

### Patch Changes

- Updated dependencies [[`811800c`](https://github.com/dadajam4/fastkit/commit/811800c8aec5dc1236a887e35aa846560b8c40f7)]:
  - @fastkit/vue-utils@0.14.5

## 0.14.6

### Patch Changes

- Updated dependencies [[`25885d2`](https://github.com/dadajam4/fastkit/commit/25885d2139c445478ce9aa7ff03539398f28cd55)]:
  - @fastkit/vue-utils@0.14.4

## 0.14.5

### Patch Changes

- [#122](https://github.com/dadajam4/fastkit/pull/122) [`d0c96fa`](https://github.com/dadajam4/fastkit/commit/d0c96faf96b6c91bcb8bc0b1ca9d22fc8ede303e) Thanks [@dadajam4](https://github.com/dadajam4)! - Update major and non-major packages

- Updated dependencies [[`d0c96fa`](https://github.com/dadajam4/fastkit/commit/d0c96faf96b6c91bcb8bc0b1ca9d22fc8ede303e)]:
  - @fastkit/color-scheme@1.0.10
  - @fastkit/tiny-logger@0.13.3
  - @fastkit/vue-utils@0.14.3

## 0.14.4

### Patch Changes

- Updated dependencies [[`5b881b9`](https://github.com/dadajam4/fastkit/commit/5b881b94ce1852c12cc3c8f6954564d5235cba4d)]:
  - @fastkit/tiny-logger@0.13.2
  - @fastkit/color-scheme@1.0.9
  - @fastkit/vue-utils@0.14.2

## 0.14.3

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme@1.0.8

## 0.14.2

### Patch Changes

- Updated dependencies [[`8e25df8`](https://github.com/dadajam4/fastkit/commit/8e25df840c83d63617f5f343939fc22abf06b4a0)]:
  - @fastkit/vue-utils@0.14.1

## 0.14.1

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme@1.0.7

## 0.14.0

### Minor Changes

- [#53](https://github.com/dadajam4/fastkit/pull/53) [`326fa29`](https://github.com/dadajam4/fastkit/commit/326fa29bf34fe8501be6c5a4fa190244d1068090) Thanks [@dadajam4](https://github.com/dadajam4)! - Migrated head to unhead package.

## 0.13.6

### Patch Changes

- [#39](https://github.com/dadajam4/fastkit/pull/39) [`40ee82f`](https://github.com/dadajam4/fastkit/commit/40ee82f4501b88e44ad9b67918df2237298493a0) Thanks [@dadajam4](https://github.com/dadajam4)! - Dependencies have been updated.

- Updated dependencies [[`40ee82f`](https://github.com/dadajam4/fastkit/commit/40ee82f4501b88e44ad9b67918df2237298493a0)]:
  - @fastkit/vue-utils@0.14.0
  - @fastkit/color-scheme@1.0.6

## 0.13.5

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme@1.0.5

## 0.13.4

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme@1.0.4

## 0.13.3

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme@1.0.3

## 0.13.2

### Patch Changes

- Updated dependencies []:
  - @fastkit/tiny-logger@0.13.1
  - @fastkit/vue-utils@0.13.1
  - @fastkit/color-scheme@1.0.2

## 0.13.1

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme@1.0.1

## 0.13.0

### Minor Changes

- First Release in Repository Migration.
