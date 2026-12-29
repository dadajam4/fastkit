# @fastkit/vue-location

## 1.1.1

### Patch Changes

- [#332](https://github.com/dadajam4/fastkit/pull/332) [`3763a46`](https://github.com/dadajam4/fastkit/commit/3763a468353c943f2ae2360b3b8baf9cd6ca6b15) Thanks [@dadajam4](https://github.com/dadajam4)! - Publish from GitHub Actions through npm trusted publishing

  **No functional change.** Releases are now authenticated by the GitHub Actions
  workflow that builds them instead of a long-lived npm token. Every package is
  released once so that npm can validate its new configuration.

- Updated dependencies [[`3763a46`](https://github.com/dadajam4/fastkit/commit/3763a468353c943f2ae2360b3b8baf9cd6ca6b15)]:
  - @fastkit/vue-utils@1.0.1

## 1.1.0

### Minor Changes

- [#251](https://github.com/dadajam4/fastkit/pull/251) [`ee05da9`](https://github.com/dadajam4/fastkit/commit/ee05da94bf4d7de98c005c343441400126b3614d) Thanks [@dadajam4](https://github.com/dadajam4)! - Fix `useTypedQuery`'s published signature, which named a vue-router 5-only type.

  The `router` parameter was left to inference:

  ```ts
  export function useTypedQuery<Schema extends QueriesSchema>(
    schema: Schema,
    router = useRouter(),
  );
  ```

  vue-router 5 declares `Router` as a conditional type (`TypesConfig extends Record<'Router', infer T> ? T : RouterClassic`), so the emitted declaration resolved it and printed the `RouterClassic` branch — exported as `_RouterClassic`, a name vue-router 4 does not have:

  ```ts
  declare function useTypedQuery<Schema extends QueriesSchema>(
    schema: Schema,
    router?: import('vue-router')._RouterClassic,
  ): TypedQuery<Schema>;
  ```

  `peerDependencies` admits `^4.4.0 || ^5.0.0`, so consumers on vue-router 4 got `TS2694: Namespace '"vue-router"' has no exported member '_RouterClassic'` with `skipLibCheck: false`, and an unchecked parameter without it.

  The parameter is now annotated as `Router`, which both majors export, and the declaration emits `router?: Router`. Verified against real installs of the published package and this build:

  | vue-router | before  | after |
  | ---------- | ------- | ----- |
  | 4.4.0      | 1 error | **0** |
  | 4.5.1      | 1 error | **0** |
  | 4.6.4      | 1 error | **0** |
  | 5.2.0      | 0       | 0     |

  So the `^4.4.0` floor is honest and the peer range stays as it is — every other vue-router name in the declarations (`NavigationFailure`, `RouteLocationNormalizedLoadedGeneric`, `_RouteLocationBase`, …) already resolves on 4.4.0.

  **This can fail a build that used to pass.** On vue-router 4 the parameter was unchecked, so `useTypedQuery(schema, anything)` compiled; it is now checked against `Router`. Calls that omit the argument — the normal case — are unaffected.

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
  - @fastkit/vue-utils@1.0.0

## 0.7.4

### Patch Changes

- [#194](https://github.com/dadajam4/fastkit/pull/194) [`d224120`](https://github.com/dadajam4/fastkit/commit/d224120639a248468c69d83f2791983cb61c248c) Thanks [@dadajam4](https://github.com/dadajam4)! - Rename the `Scheme` type parameter of `ExtractQueryInputs` to `Schema`.

  It stands for a query definition object — a description of structure — so the word is **schema**. The name of a type parameter is not referenceable, so nothing can break; it shows up in the published declaration file and in editor hints, which is the only reason to release it.

- Updated dependencies []:
  - @fastkit/vue-utils@0.18.4

## 0.7.3

### Patch Changes

- [#175](https://github.com/dadajam4/fastkit/pull/175) [`05d8bb4`](https://github.com/dadajam4/fastkit/commit/05d8bb4385811b677e323d2137a6d0e8a65186c5) Thanks [@dadajam4](https://github.com/dadajam4)! - Rebuild with the updated toolchain. No functional changes.

  `tsdown` moved from 0.22.3 to 0.22.14 (and with it rolldown from 1.1.3 to 1.2.0), which changes the emitted output even for packages whose sources are untouched — rolldown hoists some expressions into local bindings, and declaration printing differs in where it wraps lines. Comparing every `dist` file against `main`, built twice per side to filter out the known non-reproducible declaration output, 56 packages differ across 59 `.d.mts`, 26 `.map`, 18 `.mjs` and 1 `.css` file, all of them incidental.

  A few packages here also carry a refreshed dependency range — `fs-extra` 11.4.0, `typescript-eslint` 8.65.0, `eslint-plugin-vue` 10.10.0, `@vanilla-extract/rollup-plugin` 1.5.4. Each stays within the major the previous range already allowed, so resolution does not change for anyone; the declarations are just brought back in line.

  These are published together so the incidental output differences are versioned explicitly, rather than riding along unannounced in whatever release happens to touch these packages next.

- Updated dependencies [[`05d8bb4`](https://github.com/dadajam4/fastkit/commit/05d8bb4385811b677e323d2137a6d0e8a65186c5)]:
  - @fastkit/vue-utils@0.18.3

## 0.7.2

### Patch Changes

- [#166](https://github.com/dadajam4/fastkit/pull/166) [`88d561b`](https://github.com/dadajam4/fastkit/commit/88d561be563b26a9b1347f97b3eb9c21a3ef8730) Thanks [@dadajam4](https://github.com/dadajam4)! - Fix peer dependency ranges that had drifted behind the versions actually built against.

  - `vue-router`: widen the peer range from `^4.4.0` to `^4.4.0 || ^5.0.0` across the packages that declare it. Development moved to `vue-router@5.1.0`, but the peer range still only allowed the v4 major, which excluded v5 for consumers and pulled a stale `vue-router@4.6.4` into the lockfile via `@fastkit/vui-wysiwyg`. Both majors are now supported.
  - `@unhead/vue` (`@fastkit/vue-color-scheme`): bump the peer range from `^1.8.0` to `^3.0.0` to match the `3.1.3` version used in development. The previous range was two majors behind and emitted spurious peer warnings.

- Updated dependencies [[`88d561b`](https://github.com/dadajam4/fastkit/commit/88d561be563b26a9b1347f97b3eb9c21a3ef8730)]:
  - @fastkit/vue-utils@0.18.2

## 0.7.1

### Patch Changes

- [`d63b1af`](https://github.com/dadajam4/fastkit/commit/d63b1af8bf1bb131590ff540af82428cc60aeb7e) Thanks [@dadajam4](https://github.com/dadajam4)! - Strip the dangling `//# sourceMappingURL=*.d.mts.map` comment from emitted declaration files.

  tsdown (rolldown) appends this comment to every `.d.(m)ts` it emits but does not emit the referenced declaration map, so consumers' editors/build tools fail to resolve it. plugboy now removes the comment during build — but only when the referenced map is genuinely absent, so it becomes a no-op automatically if a future tsdown starts emitting real declaration maps.

  Every package in this monorepo is built by plugboy, so this patch re-publishes them all with declaration files that no longer point at a missing map.

- Updated dependencies [[`d63b1af`](https://github.com/dadajam4/fastkit/commit/d63b1af8bf1bb131590ff540af82428cc60aeb7e)]:
  - @fastkit/vue-utils@0.18.1

## 0.7.0

### Minor Changes

- [`b824e71`](https://github.com/dadajam4/fastkit/commit/b824e7136b57649d7958e257c21e8704267380e6) Thanks [@dadajam4](https://github.com/dadajam4)! - Release due to package bundler change. No functional changes included.

- Release accompanying the plugboy bundler migration (tsup → tsdown).

  No API changes are intended for this package. The minor bump exists because the package is rebuilt with the new bundler (tsdown / rolldown), and is published together so any incidental output differences are versioned explicitly.

### Patch Changes

- [`25602cb`](https://github.com/dadajam4/fastkit/commit/25602cbe1493cbeb10456b8b0e7680983d9e2ed7) Thanks [@dadajam4](https://github.com/dadajam4)! - Update dependencies and apply the associated fixes.

- Updated dependencies [[`b824e71`](https://github.com/dadajam4/fastkit/commit/b824e7136b57649d7958e257c21e8704267380e6), [`25602cb`](https://github.com/dadajam4/fastkit/commit/25602cbe1493cbeb10456b8b0e7680983d9e2ed7)]:
  - @fastkit/vue-utils@0.18.0

## 0.7.0-next.1

### Patch Changes

- Update dependencies and apply the associated fixes.

- Updated dependencies []:
  - @fastkit/vue-utils@0.18.0-next.1

## 0.7.0-next.0

### Minor Changes

- Release due to package bundler change. No functional changes included.

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.18.0-next.0

## 0.6.0

### Minor Changes

- Updated major dependencies.

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.17.0

## 0.5.0

### Minor Changes

- Updated major dependencies.

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.16.0

## 0.4.3

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.13

## 0.4.2

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.12

## 0.4.1

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.11

## 0.4.0

### Minor Changes

- [#148](https://github.com/dadajam4/fastkit/pull/148) [`8b66410`](https://github.com/dadajam4/fastkit/commit/8b66410e3423016c76956f772b86426dec99a0e7) Thanks [@nkenji09](https://github.com/nkenji09)! - 依存パッケージのアップデートを行いました

## 0.3.7

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.10

## 0.3.6

### Patch Changes

- **Improved Query Submission Behavior**
  - Added `watchKey` to monitor the current query conditions.
  - Fixed an issue where submitting `undefined` did not update the query.
  - Queries now remove parameters if they match the default value during submission.

## 0.3.5

### Patch Changes

- Reset queries on route changes.

## 0.3.4

### Patch Changes

- Improved value change checks to ambiguously handle empty strings and nullable values.

## 0.3.3

### Patch Changes

- Fixed an issue where queries were not removed when null was specified using the merge option.

## 0.3.2

### Patch Changes

- Enabled reference to the state of queries during transitions.

## 0.3.1

### Patch Changes

- Fixed an issue where `TypedQueryForm.query` could not retrieve the current query values.

## 0.3.0

### Minor Changes

- Added TypedQueryForm for query operations linked with a form.

## 0.2.9

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.9

## 0.2.8

### Patch Changes

- Updated dependencies.

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.8

## 0.2.7

### Patch Changes

- Updated dependencies only.

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.7

## 0.2.6

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.6

## 0.2.5

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.5

## 0.2.4

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.4

## 0.2.3

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.3

## 0.2.2

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.2

## 0.2.1

### Patch Changes

- Reverted the removal of the `main` field that was introduced in the previous release and restored support for the old `moduleResolution`.

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.1

## 0.2.0

### Minor Changes

- This release includes no functional changes, but it contains the following important updates:
  - Now adheres to ES Modules and the latest TypeScript standards, and the output for the `main` field and `typesVersions` is no longer generated.

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.0

## 0.1.26

### Patch Changes

- Refactored internal implementation due to a review of ESLint rules, with no changes to the specifications.

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.17

## 0.1.25

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.16

## 0.1.24

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.15

## 0.1.23

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.14

## 0.1.22

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.13

## 0.1.21

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.12

## 0.1.20

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.11

## 0.1.19

### Patch Changes

- Updated the conditional logic in the `locationIsMatched()` method to prioritize the matching conditions of the query and hash values only when those values are specified in the current route. Previously, the method prioritized the current route's values in all cases.

## 0.1.18

### Patch Changes

- Added a method to check if the current route matches the specified location.

## 0.1.17

### Patch Changes

- Corrected an issue in which, when the default setting is a function, the function itself was mistakenly set as the default value instead of its return value.

## 0.1.16

### Patch Changes

- Type inference for cases where a function was specified for the default has been corrected.

## 0.1.15

### Patch Changes

- I have added an interface for manual export to the TypedQuery interface and an interface for referencing the latest extraction information.

## 0.1.14

### Patch Changes

- [#141](https://github.com/dadajam4/fastkit/pull/141) [`2018742`](https://github.com/dadajam4/fastkit/commit/2018742147de0e5fc94c1d83754abe27fed895b3) Thanks [@dadajam4](https://github.com/dadajam4)! - I have improved several interfaces and the behavior of query operations.

## 0.1.13

### Patch Changes

- Add Typed Query composables.

## 0.1.12

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.10

## 0.1.11

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.9

## 0.1.10

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.8

## 0.1.9

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.7

## 0.1.8

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.6

## 0.1.7

### Patch Changes

- Updated dependencies [[`811800c`](https://github.com/dadajam4/fastkit/commit/811800c8aec5dc1236a887e35aa846560b8c40f7)]:
  - @fastkit/vue-utils@0.14.5

## 0.1.6

### Patch Changes

- Updated dependencies [[`25885d2`](https://github.com/dadajam4/fastkit/commit/25885d2139c445478ce9aa7ff03539398f28cd55)]:
  - @fastkit/vue-utils@0.14.4

## 0.1.5

### Patch Changes

- [#122](https://github.com/dadajam4/fastkit/pull/122) [`d0c96fa`](https://github.com/dadajam4/fastkit/commit/d0c96faf96b6c91bcb8bc0b1ca9d22fc8ede303e) Thanks [@dadajam4](https://github.com/dadajam4)! - Update major and non-major packages

- Updated dependencies [[`d0c96fa`](https://github.com/dadajam4/fastkit/commit/d0c96faf96b6c91bcb8bc0b1ca9d22fc8ede303e)]:
  - @fastkit/vue-utils@0.14.3

## 0.1.4

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.2

## 0.1.3

### Patch Changes

- Updated dependencies [[`8e25df8`](https://github.com/dadajam4/fastkit/commit/8e25df840c83d63617f5f343939fc22abf06b4a0)]:
  - @fastkit/vue-utils@0.14.1

## 0.1.2

### Patch Changes

- Updated dependencies [[`40ee82f`](https://github.com/dadajam4/fastkit/commit/40ee82f4501b88e44ad9b67918df2237298493a0)]:
  - @fastkit/vue-utils@0.14.0

## 0.1.1

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.13.1

## 0.1.0

### Minor Changes

- First Release in Repository Migration.
