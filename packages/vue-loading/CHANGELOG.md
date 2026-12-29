# @fastkit/vue-loading

## 1.0.1

### Patch Changes

- [#332](https://github.com/dadajam4/fastkit/pull/332) [`3763a46`](https://github.com/dadajam4/fastkit/commit/3763a468353c943f2ae2360b3b8baf9cd6ca6b15) Thanks [@dadajam4](https://github.com/dadajam4)! - Publish from GitHub Actions through npm trusted publishing

  **No functional change.** Releases are now authenticated by the GitHub Actions
  workflow that builds them instead of a long-lived npm token. Every package is
  released once so that npm can validate its new configuration.

- Updated dependencies [[`3763a46`](https://github.com/dadajam4/fastkit/commit/3763a468353c943f2ae2360b3b8baf9cd6ca6b15)]:
  - @fastkit/color-scheme@2.2.5
  - @fastkit/helpers@1.1.1
  - @fastkit/tiny-logger@1.1.1
  - @fastkit/vue-color-scheme@1.0.2
  - @fastkit/vue-utils@1.0.1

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
  - @fastkit/helpers@1.0.0
  - @fastkit/tiny-logger@1.0.0
  - @fastkit/vue-color-scheme@1.0.0
  - @fastkit/vue-utils@1.0.0
  - @fastkit/color-scheme@2.2.4

## 0.18.6

### Patch Changes

- Updated dependencies [[`d224120`](https://github.com/dadajam4/fastkit/commit/d224120639a248468c69d83f2791983cb61c248c), [`2fcdd66`](https://github.com/dadajam4/fastkit/commit/2fcdd6634e2583235f710074adf1c0cb648a9099), [`a879812`](https://github.com/dadajam4/fastkit/commit/a8798127ed358898d3e7315d54fff9f6d61e5838)]:
  - @fastkit/helpers@0.17.0
  - @fastkit/vue-color-scheme@0.19.0
  - @fastkit/tiny-logger@0.16.3
  - @fastkit/vue-utils@0.18.4

## 0.18.5

### Patch Changes

- [#178](https://github.com/dadajam4/fastkit/pull/178) [`b1feb84`](https://github.com/dadajam4/fastkit/commit/b1feb84f16f5a03c105f85f38cc246fc35561861) Thanks [@dadajam4](https://github.com/dadajam4)! - Emit the vendor prefixes the supported browsers still need.

  No build target was declared anywhere, so tsdown applied no syntax lowering and lightningcss added no prefixes. The published stylesheets shipped bare `user-select`, which Safari ignores without `-webkit-`, along with `text-fill-color`, `text-size-adjust` and `text-decoration`. Consumers only got working output when their own bundler happened to re-process the CSS with a suitable target — an implicit dependency on someone else's default.

  `plugboy.project.ts` now declares one browser support policy for every workspace: Baseline "widely available" as of two years ago, resolved with `browserslist "baseline 2024"` (chrome130 / edge130 / firefox132 / safari18.2 / ios18.2), plus `node22.12`. `css.target` inherits it, so syntax lowering and prefixing always agree with the same list, and the policy is reviewed and bumped on a schedule rather than hardcoded per stylesheet.

  Only these five packages ship CSS that changes; every package's JavaScript output is byte-identical, since the syntax in use is already supported by the declared targets.

## 0.18.4

### Patch Changes

- [#175](https://github.com/dadajam4/fastkit/pull/175) [`05d8bb4`](https://github.com/dadajam4/fastkit/commit/05d8bb4385811b677e323d2137a6d0e8a65186c5) Thanks [@dadajam4](https://github.com/dadajam4)! - Emit Sass stylesheets in a deterministic order.

  `rollup-plugin-sass` appends each stylesheet to a flat array from its `transform` hook and joins that array as-is. rolldown runs `transform` concurrently, so the array ended up in whatever order the transforms happened to finish, and building the same sources twice produced CSS with the rule blocks in a different order — which matters, because that order is the cascade order. Building this repo three times produced three different `vui.css` files.

  The plugin now joins the collected entries in the bundle's module execution order, which is already stable. Every stylesheet is a module in the graph, so the order is fully determined; anything the graph does not account for keeps its collected order, after the entries that could be placed.

  No rules are added, removed or rewritten — only reordered. This was verified during the build for all five affected packages: the byte length is unchanged and the set of rule blocks is an exact permutation of the previous output. The patch bumps for the CSS-emitting packages are there because their published `.css` changes order.

- Updated dependencies [[`05d8bb4`](https://github.com/dadajam4/fastkit/commit/05d8bb4385811b677e323d2137a6d0e8a65186c5)]:
  - @fastkit/color-scheme@2.2.3
  - @fastkit/helpers@0.16.2
  - @fastkit/tiny-logger@0.16.2
  - @fastkit/vue-color-scheme@0.18.3
  - @fastkit/vue-utils@0.18.3

## 0.18.3

### Patch Changes

- [#167](https://github.com/dadajam4/fastkit/pull/167) [`edd4249`](https://github.com/dadajam4/fastkit/commit/edd4249e45ebdf39e6f3563a60c1b1c08aef8ea7) Thanks [@dadajam4](https://github.com/dadajam4)! - Drop the unnecessary `vue-router` peer dependency from `@fastkit/vue-loading`. The package does not use `vue-router` at all — neither its source nor its published output references it — so requiring consumers to provide `vue-router` was spurious.

- Updated dependencies [[`edd4249`](https://github.com/dadajam4/fastkit/commit/edd4249e45ebdf39e6f3563a60c1b1c08aef8ea7)]:
  - @fastkit/color-scheme@2.2.2

## 0.18.2

### Patch Changes

- [#166](https://github.com/dadajam4/fastkit/pull/166) [`88d561b`](https://github.com/dadajam4/fastkit/commit/88d561be563b26a9b1347f97b3eb9c21a3ef8730) Thanks [@dadajam4](https://github.com/dadajam4)! - Fix peer dependency ranges that had drifted behind the versions actually built against.

  - `vue-router`: widen the peer range from `^4.4.0` to `^4.4.0 || ^5.0.0` across the packages that declare it. Development moved to `vue-router@5.1.0`, but the peer range still only allowed the v4 major, which excluded v5 for consumers and pulled a stale `vue-router@4.6.4` into the lockfile via `@fastkit/vui-wysiwyg`. Both majors are now supported.
  - `@unhead/vue` (`@fastkit/vue-color-scheme`): bump the peer range from `^1.8.0` to `^3.0.0` to match the `3.1.3` version used in development. The previous range was two majors behind and emitted spurious peer warnings.

- Updated dependencies [[`88d561b`](https://github.com/dadajam4/fastkit/commit/88d561be563b26a9b1347f97b3eb9c21a3ef8730)]:
  - @fastkit/vue-utils@0.18.2
  - @fastkit/vue-color-scheme@0.18.2

## 0.18.1

### Patch Changes

- [`d63b1af`](https://github.com/dadajam4/fastkit/commit/d63b1af8bf1bb131590ff540af82428cc60aeb7e) Thanks [@dadajam4](https://github.com/dadajam4)! - Strip the dangling `//# sourceMappingURL=*.d.mts.map` comment from emitted declaration files.

  tsdown (rolldown) appends this comment to every `.d.(m)ts` it emits but does not emit the referenced declaration map, so consumers' editors/build tools fail to resolve it. plugboy now removes the comment during build — but only when the referenced map is genuinely absent, so it becomes a no-op automatically if a future tsdown starts emitting real declaration maps.

  Every package in this monorepo is built by plugboy, so this patch re-publishes them all with declaration files that no longer point at a missing map.

- Updated dependencies [[`d63b1af`](https://github.com/dadajam4/fastkit/commit/d63b1af8bf1bb131590ff540af82428cc60aeb7e)]:
  - @fastkit/color-scheme@2.2.1
  - @fastkit/helpers@0.16.1
  - @fastkit/tiny-logger@0.16.1
  - @fastkit/vue-color-scheme@0.18.1
  - @fastkit/vue-utils@0.18.1

## 0.18.0

### Minor Changes

- [`b824e71`](https://github.com/dadajam4/fastkit/commit/b824e7136b57649d7958e257c21e8704267380e6) Thanks [@dadajam4](https://github.com/dadajam4)! - Release due to package bundler change. No functional changes included.

- Release accompanying the plugboy bundler migration (tsup → tsdown).

  No API changes are intended for this package. The minor bump exists because the package is rebuilt with the new bundler (tsdown / rolldown), and is published together so any incidental output differences are versioned explicitly.

### Patch Changes

- [`25602cb`](https://github.com/dadajam4/fastkit/commit/25602cbe1493cbeb10456b8b0e7680983d9e2ed7) Thanks [@dadajam4](https://github.com/dadajam4)! - Update dependencies and apply the associated fixes.

- Updated dependencies [[`b824e71`](https://github.com/dadajam4/fastkit/commit/b824e7136b57649d7958e257c21e8704267380e6), [`25602cb`](https://github.com/dadajam4/fastkit/commit/25602cbe1493cbeb10456b8b0e7680983d9e2ed7)]:
  - @fastkit/vue-color-scheme@0.18.0
  - @fastkit/color-scheme@2.2.0
  - @fastkit/tiny-logger@0.16.0
  - @fastkit/vue-utils@0.18.0
  - @fastkit/helpers@0.16.0

## 0.18.0-next.1

### Patch Changes

- Update dependencies and apply the associated fixes.

- Updated dependencies []:
  - @fastkit/vue-color-scheme@0.18.0-next.1
  - @fastkit/color-scheme@2.2.0-next.1
  - @fastkit/tiny-logger@0.16.0-next.1
  - @fastkit/vue-utils@0.18.0-next.1
  - @fastkit/helpers@0.16.0-next.1

## 0.18.0-next.0

### Minor Changes

- Release due to package bundler change. No functional changes included.

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-color-scheme@0.18.0-next.0
  - @fastkit/color-scheme@3.0.0-next.0
  - @fastkit/tiny-logger@0.16.0-next.0
  - @fastkit/vue-utils@0.18.0-next.0
  - @fastkit/helpers@0.16.0-next.0

## 0.17.0

### Minor Changes

- Updated major dependencies.

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.17.0
  - @fastkit/vue-color-scheme@0.16.1

## 0.16.0

### Minor Changes

- Updated major dependencies.

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-color-scheme@0.16.0
  - @fastkit/vue-utils@0.16.0
  - @fastkit/helpers@0.15.0
  - @fastkit/tiny-logger@0.15.0
  - @fastkit/color-scheme@2.1.0

## 0.15.16

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.13
  - @fastkit/vue-color-scheme@0.15.16

## 0.15.15

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.12
  - @fastkit/vue-color-scheme@0.15.15

## 0.15.14

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.11
  - @fastkit/vue-color-scheme@0.15.14

## 0.15.13

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.10
  - @fastkit/vue-color-scheme@0.15.13

## 0.15.12

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.9
  - @fastkit/vue-color-scheme@0.15.12
  - @fastkit/helpers@0.14.5
  - @fastkit/color-scheme@2.0.10
  - @fastkit/tiny-logger@0.14.5

## 0.15.11

### Patch Changes

- Updated dependencies.

- Updated dependencies []:
  - @fastkit/vue-color-scheme@0.15.11
  - @fastkit/color-scheme@2.0.9
  - @fastkit/vue-utils@0.15.8

## 0.15.10

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-color-scheme@0.15.10
  - @fastkit/color-scheme@2.0.8

## 0.15.9

### Patch Changes

- Updated dependencies only.

- Updated dependencies []:
  - @fastkit/vue-color-scheme@0.15.9
  - @fastkit/vue-utils@0.15.7
  - @fastkit/color-scheme@2.0.7

## 0.15.8

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.6
  - @fastkit/vue-color-scheme@0.15.8

## 0.15.7

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.14.4
  - @fastkit/tiny-logger@0.14.4
  - @fastkit/vue-utils@0.15.5
  - @fastkit/color-scheme@2.0.6
  - @fastkit/vue-color-scheme@0.15.7

## 0.15.6

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.14.3
  - @fastkit/tiny-logger@0.14.3
  - @fastkit/vue-utils@0.15.4
  - @fastkit/color-scheme@2.0.5
  - @fastkit/vue-color-scheme@0.15.6

## 0.15.5

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.14.2
  - @fastkit/tiny-logger@0.14.2
  - @fastkit/vue-utils@0.15.3
  - @fastkit/color-scheme@2.0.4
  - @fastkit/vue-color-scheme@0.15.5

## 0.15.4

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.2
  - @fastkit/vue-color-scheme@0.15.4

## 0.15.3

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme@2.0.3
  - @fastkit/vue-color-scheme@0.15.3

## 0.15.2

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme@2.0.2
  - @fastkit/vue-color-scheme@0.15.2

## 0.15.1

### Patch Changes

- Reverted the removal of the `main` field that was introduced in the previous release and restored support for the old `moduleResolution`.

- Updated dependencies []:
  - @fastkit/vue-color-scheme@0.15.1
  - @fastkit/color-scheme@2.0.1
  - @fastkit/tiny-logger@0.14.1
  - @fastkit/vue-utils@0.15.1
  - @fastkit/helpers@0.14.1

## 0.15.0

### Minor Changes

- This release includes no functional changes, but it contains the following important updates:
  - Now adheres to ES Modules and the latest TypeScript standards, and the output for the `main` field and `typesVersions` is no longer generated.

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-color-scheme@0.15.0
  - @fastkit/color-scheme@2.0.0
  - @fastkit/tiny-logger@0.14.0
  - @fastkit/vue-utils@0.15.0
  - @fastkit/helpers@0.14.0

## 0.14.20

### Patch Changes

- Refactored internal implementation due to a review of ESLint rules, with no changes to the specifications.

- Updated dependencies []:
  - @fastkit/vue-color-scheme@0.14.19
  - @fastkit/color-scheme@1.0.15
  - @fastkit/vue-utils@0.14.17
  - @fastkit/helpers@0.13.8
  - @fastkit/tiny-logger@0.13.8

## 0.14.19

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.16
  - @fastkit/vue-color-scheme@0.14.18

## 0.14.18

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.15
  - @fastkit/vue-color-scheme@0.14.17

## 0.14.17

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.14
  - @fastkit/vue-color-scheme@0.14.16

## 0.14.16

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.13
  - @fastkit/vue-color-scheme@0.14.15

## 0.14.15

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.13.7
  - @fastkit/tiny-logger@0.13.7
  - @fastkit/vue-utils@0.14.12
  - @fastkit/color-scheme@1.0.14
  - @fastkit/vue-color-scheme@0.14.14

## 0.14.14

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.13.6
  - @fastkit/tiny-logger@0.13.6
  - @fastkit/vue-utils@0.14.11
  - @fastkit/color-scheme@1.0.13
  - @fastkit/vue-color-scheme@0.14.13

## 0.14.13

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.13.5
  - @fastkit/tiny-logger@0.13.5
  - @fastkit/vue-utils@0.14.10
  - @fastkit/color-scheme@1.0.12
  - @fastkit/vue-color-scheme@0.14.12

## 0.14.12

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.13.4
  - @fastkit/tiny-logger@0.13.4
  - @fastkit/vue-utils@0.14.9
  - @fastkit/color-scheme@1.0.11
  - @fastkit/vue-color-scheme@0.14.11

## 0.14.11

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.8
  - @fastkit/vue-color-scheme@0.14.10

## 0.14.10

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.7
  - @fastkit/vue-color-scheme@0.14.9

## 0.14.9

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.6
  - @fastkit/vue-color-scheme@0.14.8

## 0.14.8

### Patch Changes

- Updated dependencies [[`811800c`](https://github.com/dadajam4/fastkit/commit/811800c8aec5dc1236a887e35aa846560b8c40f7)]:
  - @fastkit/vue-utils@0.14.5
  - @fastkit/vue-color-scheme@0.14.7

## 0.14.7

### Patch Changes

- Updated dependencies [[`25885d2`](https://github.com/dadajam4/fastkit/commit/25885d2139c445478ce9aa7ff03539398f28cd55)]:
  - @fastkit/vue-utils@0.14.4
  - @fastkit/vue-color-scheme@0.14.6

## 0.14.6

### Patch Changes

- [#122](https://github.com/dadajam4/fastkit/pull/122) [`d0c96fa`](https://github.com/dadajam4/fastkit/commit/d0c96faf96b6c91bcb8bc0b1ca9d22fc8ede303e) Thanks [@dadajam4](https://github.com/dadajam4)! - Update major and non-major packages

- Updated dependencies [[`d0c96fa`](https://github.com/dadajam4/fastkit/commit/d0c96faf96b6c91bcb8bc0b1ca9d22fc8ede303e)]:
  - @fastkit/vue-color-scheme@0.14.5
  - @fastkit/helpers@0.13.3
  - @fastkit/color-scheme@1.0.10
  - @fastkit/tiny-logger@0.13.3
  - @fastkit/vue-utils@0.14.3

## 0.14.5

### Patch Changes

- Updated dependencies [[`5b881b9`](https://github.com/dadajam4/fastkit/commit/5b881b94ce1852c12cc3c8f6954564d5235cba4d)]:
  - @fastkit/tiny-logger@0.13.2
  - @fastkit/helpers@0.13.2
  - @fastkit/color-scheme@1.0.9
  - @fastkit/vue-color-scheme@0.14.4
  - @fastkit/vue-utils@0.14.2

## 0.14.4

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme@1.0.8
  - @fastkit/vue-color-scheme@0.14.3

## 0.14.3

### Patch Changes

- Updated dependencies [[`8e25df8`](https://github.com/dadajam4/fastkit/commit/8e25df840c83d63617f5f343939fc22abf06b4a0)]:
  - @fastkit/vue-utils@0.14.1
  - @fastkit/vue-color-scheme@0.14.2

## 0.14.2

### Patch Changes

- [#67](https://github.com/dadajam4/fastkit/pull/67) [`93488f2`](https://github.com/dadajam4/fastkit/commit/93488f21251f32ed5d577f854146815bd6307161) Thanks [@dadajam4](https://github.com/dadajam4)! - Rebuild in build dependency update.

- Updated dependencies []:
  - @fastkit/color-scheme@1.0.7
  - @fastkit/vue-color-scheme@0.14.1

## 0.14.1

### Patch Changes

- Updated dependencies [[`326fa29`](https://github.com/dadajam4/fastkit/commit/326fa29bf34fe8501be6c5a4fa190244d1068090)]:
  - @fastkit/vue-color-scheme@0.14.0

## 0.14.0

### Minor Changes

- [#39](https://github.com/dadajam4/fastkit/pull/39) [`40ee82f`](https://github.com/dadajam4/fastkit/commit/40ee82f4501b88e44ad9b67918df2237298493a0) Thanks [@dadajam4](https://github.com/dadajam4)! - Updated Vue to improve type support for slots, etc.
  This improvement is based on the following Vue.js 3.3 release

  https://blog.vuejs.org/posts/vue-3-3

### Patch Changes

- Updated dependencies [[`40ee82f`](https://github.com/dadajam4/fastkit/commit/40ee82f4501b88e44ad9b67918df2237298493a0), [`40ee82f`](https://github.com/dadajam4/fastkit/commit/40ee82f4501b88e44ad9b67918df2237298493a0)]:
  - @fastkit/vue-utils@0.14.0
  - @fastkit/vue-color-scheme@0.13.6
  - @fastkit/color-scheme@1.0.6

## 0.13.6

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme@1.0.5
  - @fastkit/vue-color-scheme@0.13.5

## 0.13.5

### Patch Changes

- [#33](https://github.com/dadajam4/fastkit/pull/33) [`dc6b10a4`](https://github.com/dadajam4/fastkit/commit/dc6b10a4d3279dd24de1f7f1b5113dcec52b63ad) Thanks [@dadajam4](https://github.com/dadajam4)! - Updated build to optimize CSS layers.

- Updated dependencies []:
  - @fastkit/color-scheme@1.0.4
  - @fastkit/vue-color-scheme@0.13.4

## 0.13.4

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme@1.0.3
  - @fastkit/vue-color-scheme@0.13.3

## 0.13.3

### Patch Changes

- [#29](https://github.com/dadajam4/fastkit/pull/29) [`821790ac`](https://github.com/dadajam4/fastkit/commit/821790acf74c162e584a535a7888e69bd3f1b9eb) Thanks [@dadajam4](https://github.com/dadajam4)! - A CSS layer is applied so that the user can properly override the style.

## 0.13.2

### Patch Changes

- Updated dependencies [[`3ed3703a`](https://github.com/dadajam4/fastkit/commit/3ed3703aa9092bf47caed6ec192ef4d5a7621d34)]:
  - @fastkit/helpers@0.13.1
  - @fastkit/tiny-logger@0.13.1
  - @fastkit/vue-utils@0.13.1
  - @fastkit/color-scheme@1.0.2
  - @fastkit/vue-color-scheme@0.13.2

## 0.13.1

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme@1.0.1
  - @fastkit/vue-color-scheme@0.13.1

## 0.13.0

### Minor Changes

- First Release in Repository Migration.
