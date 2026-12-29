# @fastkit/vue-page

## 2.0.1

### Patch Changes

- [#332](https://github.com/dadajam4/fastkit/pull/332) [`3763a46`](https://github.com/dadajam4/fastkit/commit/3763a468353c943f2ae2360b3b8baf9cd6ca6b15) Thanks [@dadajam4](https://github.com/dadajam4)! - Publish from GitHub Actions through npm trusted publishing

  **No functional change.** Releases are now authenticated by the GitHub Actions
  workflow that builds them instead of a long-lived npm token. Every package is
  released once so that npm can validate its new configuration.

- Updated dependencies [[`3763a46`](https://github.com/dadajam4/fastkit/commit/3763a468353c943f2ae2360b3b8baf9cd6ca6b15)]:
  - @fastkit/cookies@1.1.1
  - @fastkit/ev@1.0.1
  - @fastkit/helpers@1.1.1
  - @fastkit/tiny-logger@1.1.1
  - @fastkit/vue-utils@1.0.1

## 2.0.0

### Major Changes

- [#269](https://github.com/dadajam4/fastkit/pull/269) [`95973b0`](https://github.com/dadajam4/fastkit/commit/95973b04d175bec2d1cb8c233a261d9ee43b53b1) Thanks [@dadajam4](https://github.com/dadajam4)! - Receive the server context instead of assembling one, and stop needing Node to do it.

  This package owns the page lifecycle — routing, prefetch, error pages, page state. It also owned a piece of HTTP transport: it imported `IncomingMessage` / `ServerResponse` from `node:http`, **built** the `Cookies` instance out of `{ req, res }`, and wrote `response.statusCode` directly. That is why `@types/node` was a peer here, and why the page layer could not run anywhere `node:http` does not exist.

  The boundary now sits where it belongs. The transport layer builds the context; this package receives it and never assembles one.

  ```ts
  export interface VuePageServerContext {
    /** web-standard, so this layer runs wherever its transport does */
    request: Request;
    /** where status and headers for this render are written */
    response: PageResponseDraft;
    /** built by the transport layer, the only side that knows what the request is */
    cookies: Cookies;
    /** adapter-specific handle. This package never looks inside it. */
    runtime?: unknown;
  }
  ```

  `PageResponseDraft` is the mutable sibling of `WrittenResponse` — the same three pieces, but `headers` is a `Headers` rather than a `Record<string, string>`, so a multi-value `Set-Cookie` survives being written into it. Both types are declared here and re-exported by `@fastkit/vot`, the same way `WrittenResponse` already is.

  **`@types/node` is no longer a peer dependency.** Nothing published from this package names `node:http` any more.

  ## Migration

  **`settings.request` / `settings.response` become `settings.server`.** The transport layer now supplies the cookie jar too:

  ```diff
   installVuePageControl({
     app,
     router,
  -  request,   // IncomingMessage
  -  response,  // ServerResponse
  +  server: {
  +    request,                                    // Request
  +    response: { headers: new Headers() },       // PageResponseDraft
  +    cookies: new Cookies({ request, headers }), // built by you
  +  },
   });
  ```

  **`control.request` is a `Request`, and `control.response` is a `PageResponseDraft`.** The read-side names are unchanged — `control.request`, `control.response`, `control.cookies` all still work — but the types are not, and code that reached through `control.response` for `setHeader` / `writeHead` / `end` has to get the real response from the transport layer instead. That is what `server.runtime` is for; `@fastkit/vot` puts its Node objects there.

  Node header access moves with it: `request.headers['accept-language']` becomes `request.headers.get('accept-language')`.

  **The "response has finished" check is gone.** `_writeStates` used to skip when `response.headersSent` was true. A draft does not know whether anything went out on the wire, and it should not: the transport owns the draft and applies it once the render is over, so nothing can have been sent while the render was still running.

  A control built with no server context — the browser, or a server render given nothing — behaves as before: the browser jar is built from `document`, and a contextless server render gets an inert jar that reads nothing and writes nowhere.

### Patch Changes

- Updated dependencies [[`2346b16`](https://github.com/dadajam4/fastkit/commit/2346b16c15db7b97b721174ea09a06b2304d89a8), [`98bfb47`](https://github.com/dadajam4/fastkit/commit/98bfb47338c1e9c562c5359ed18745ab54194b49)]:
  - @fastkit/cookies@1.1.0

## 1.1.1

### Patch Changes

- [#253](https://github.com/dadajam4/fastkit/pull/253) [`e9da85f`](https://github.com/dadajam4/fastkit/commit/e9da85f5a48cfb0d63459144262f77d62775e980) Thanks [@dadajam4](https://github.com/dadajam4)! - Declare `@types/node`, which the published declarations have always needed.

  `@fastkit/plugboy` names `node:fs` and `NodeJS.ErrnoException`, and `@fastkit/cookies` and `@fastkit/vue-page` name `IncomingMessage` / `ServerResponse` from `node:http`. None of them said so, so a consumer without Node's types in scope got errors from inside these packages with `skipLibCheck: false`.

  All three already run in Node — they are in the repo's own `RUNS_IN_NODE` set and declare `engines.node` — so `"@types/node": ">=20"` as a peer states an existing implicit requirement, in the shape `@fastkit/vot` already uses. No upper bound: it describes the consumer's Node types rather than an API these packages call.

  Patch for the same reason the `engines` additions in [#212](https://github.com/dadajam4/fastkit/issues/212) were: no code changes, and nothing that was working stops working.

- Updated dependencies [[`e9da85f`](https://github.com/dadajam4/fastkit/commit/e9da85f5a48cfb0d63459144262f77d62775e980), [`e9da85f`](https://github.com/dadajam4/fastkit/commit/e9da85f5a48cfb0d63459144262f77d62775e980), [`e9da85f`](https://github.com/dadajam4/fastkit/commit/e9da85f5a48cfb0d63459144262f77d62775e980)]:
  - @fastkit/helpers@1.1.0
  - @fastkit/cookies@1.0.1
  - @fastkit/tiny-logger@1.1.0

## 1.1.0

### Minor Changes

- [#231](https://github.com/dadajam4/fastkit/pull/231) [`59ccb9a`](https://github.com/dadajam4/fastkit/commit/59ccb9a3ea3da1c70b594bae1de5919cc5e1c188) Thanks [@dadajam4](https://github.com/dadajam4)! - Make force-prefetch actually remount the page, and scope its state to the control

  `prefetchHandler` returning `true` was only ever doing half its job. It kept the
  prefetch from being skipped -- that part worked -- but the remount that lets the
  page pick the fresh data up never happened.

  The flag that drives the remount was recorded **only on the server**:

  ```ts
  export function setForcePrefetchStates(pageKey: string, value: boolean) {
    if (IN_WINDOW) return; // <- browser: do nothing
    ...
  }
  ```

  Its one effect is to change the `key` passed to the page component, so the
  component is torn down and set up again. A vnode key means nothing to a server
  render, which happens once and never reconciles, and keys are not serialized
  into the HTML. So the flag was written where it could not act, and never written
  where it could. `[#230](https://github.com/dadajam4/fastkit/issues/230)` has the full trace.

  The guard is now the other way round. On a client navigation, a `prefetchHandler`
  that returns `true` remounts the page as intended.

  **The flags also moved onto `VuePageControl`.** They used to live in a
  module-level object, which in a long-lived SSR process is shared by every
  concurrent request -- two in-flight requests resolving the same page key would
  consume each other's entries, and an entry whose page never rendered stayed for
  the life of the process. `resetForcePrefetchStates()` existed for that and was
  never called; it is removed. Being client-only now makes the sharing moot in
  practice, but the control is the honest owner: it is what owns a navigation.

  **What to check when upgrading.** If you have a `prefetchHandler` that returns
  `true`, the page it applies to will now remount on a client navigation where
  before it silently did not. That is the documented behaviour of the API, and
  what a `forcePrefetch` is for -- but if a page was relying on surviving that
  navigation (holding local component state across it, say), it no longer does.
  Return `false`/`undefined` from the handler for those cases.

  No API surface changed: `prefetchHandler`, `PrefetchHandlerContext` and the
  `forcePrefetch` return value are all as before. The removed
  `setForcePrefetchStates` / `getForcePrefetchStates` / `consumeForcePrefetchStates`
  / `resetForcePrefetchStates` functions were internal to `utils.ts` and never
  exported from the package entry.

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
  - @fastkit/cookies@1.0.0
  - @fastkit/ev@1.0.0
  - @fastkit/helpers@1.0.0
  - @fastkit/tiny-logger@1.0.0
  - @fastkit/vue-utils@1.0.0

## 0.18.5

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
  - @fastkit/cookies@0.17.2

## 0.18.4

### Patch Changes

- Updated dependencies [[`d224120`](https://github.com/dadajam4/fastkit/commit/d224120639a248468c69d83f2791983cb61c248c)]:
  - @fastkit/helpers@0.17.0
  - @fastkit/cookies@0.17.1
  - @fastkit/tiny-logger@0.16.3
  - @fastkit/vue-utils@0.18.4

## 0.18.3

### Patch Changes

- Updated dependencies [[`05d8bb4`](https://github.com/dadajam4/fastkit/commit/05d8bb4385811b677e323d2137a6d0e8a65186c5), [`05d8bb4`](https://github.com/dadajam4/fastkit/commit/05d8bb4385811b677e323d2137a6d0e8a65186c5), [`05d8bb4`](https://github.com/dadajam4/fastkit/commit/05d8bb4385811b677e323d2137a6d0e8a65186c5)]:
  - @fastkit/cookies@0.17.0
  - @fastkit/ev@0.15.2
  - @fastkit/helpers@0.16.2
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
  - @fastkit/cookies@0.16.1
  - @fastkit/ev@0.15.1
  - @fastkit/helpers@0.16.1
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
  - @fastkit/tiny-logger@0.16.0
  - @fastkit/vue-utils@0.18.0
  - @fastkit/cookies@0.16.0
  - @fastkit/helpers@0.16.0
  - @fastkit/ev@0.15.0

## 0.18.0-next.1

### Patch Changes

- Update dependencies and apply the associated fixes.

- Updated dependencies []:
  - @fastkit/tiny-logger@0.16.0-next.1
  - @fastkit/vue-utils@0.18.0-next.1
  - @fastkit/cookies@0.16.0-next.1
  - @fastkit/helpers@0.16.0-next.1
  - @fastkit/ev@0.15.0-next.1

## 0.18.0-next.0

### Minor Changes

- Release due to package bundler change. No functional changes included.

### Patch Changes

- Updated dependencies []:
  - @fastkit/tiny-logger@0.16.0-next.0
  - @fastkit/vue-utils@0.18.0-next.0
  - @fastkit/cookies@0.16.0-next.0
  - @fastkit/helpers@0.16.0-next.0
  - @fastkit/ev@0.15.0-next.0

## 0.17.0

### Patch Changes

- Fixed a regression where the return type of `createPrefetch().inject()` incorrectly included `undefined` in its union type.

- Updated dependencies []:
  - @fastkit/vue-utils@0.17.0

## 0.16.0

### Minor Changes

- Updated major dependencies.

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.16.0
  - @fastkit/cookies@0.15.0
  - @fastkit/helpers@0.15.0
  - @fastkit/tiny-logger@0.15.0

## 0.15.14

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.13

## 0.15.13

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.12

## 0.15.12

### Patch Changes

- **Fixed**: Warning shown when slot functions were executed outside of their rendering scope.

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.11

## 0.15.11

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.10

## 0.15.10

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.9
  - @fastkit/cookies@0.14.6
  - @fastkit/helpers@0.14.5
  - @fastkit/tiny-logger@0.14.5

## 0.15.9

### Patch Changes

- Updated dependencies.

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.8

## 0.15.8

### Patch Changes

- Updated dependencies []:
  - @fastkit/cookies@0.14.5

## 0.15.7

### Patch Changes

- Updated dependencies only.

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.7

## 0.15.6

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.6

## 0.15.5

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.14.4
  - @fastkit/cookies@0.14.4
  - @fastkit/tiny-logger@0.14.4
  - @fastkit/vue-utils@0.15.5

## 0.15.4

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.14.3
  - @fastkit/cookies@0.14.3
  - @fastkit/tiny-logger@0.14.3
  - @fastkit/vue-utils@0.15.4

## 0.15.3

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.14.2
  - @fastkit/cookies@0.14.2
  - @fastkit/tiny-logger@0.14.2
  - @fastkit/vue-utils@0.15.3

## 0.15.2

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.2

## 0.15.1

### Patch Changes

- Reverted the removal of the `main` field that was introduced in the previous release and restored support for the old `moduleResolution`.

- Updated dependencies []:
  - @fastkit/tiny-logger@0.14.1
  - @fastkit/vue-utils@0.15.1
  - @fastkit/cookies@0.14.1
  - @fastkit/helpers@0.14.1
  - @fastkit/ev@0.14.1

## 0.15.0

### Minor Changes

- This release includes no functional changes, but it contains the following important updates:
  - Now adheres to ES Modules and the latest TypeScript standards, and the output for the `main` field and `typesVersions` is no longer generated.

### Patch Changes

- Updated dependencies []:
  - @fastkit/tiny-logger@0.14.0
  - @fastkit/vue-utils@0.15.0
  - @fastkit/cookies@0.14.0
  - @fastkit/helpers@0.14.0
  - @fastkit/ev@0.14.0

## 0.14.17

### Patch Changes

- Refactored internal implementation due to a review of ESLint rules, with no changes to the specifications.

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.17
  - @fastkit/cookies@0.13.8
  - @fastkit/helpers@0.13.8
  - @fastkit/ev@0.13.2
  - @fastkit/tiny-logger@0.13.8

## 0.14.16

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.16

## 0.14.15

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.15

## 0.14.14

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.14

## 0.14.13

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.13

## 0.14.12

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.13.7
  - @fastkit/cookies@0.13.7
  - @fastkit/tiny-logger@0.13.7
  - @fastkit/vue-utils@0.14.12

## 0.14.11

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.13.6
  - @fastkit/cookies@0.13.6
  - @fastkit/tiny-logger@0.13.6
  - @fastkit/vue-utils@0.14.11

## 0.14.10

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.13.5
  - @fastkit/cookies@0.13.5
  - @fastkit/tiny-logger@0.13.5
  - @fastkit/vue-utils@0.14.10

## 0.14.9

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.13.4
  - @fastkit/cookies@0.13.4
  - @fastkit/tiny-logger@0.13.4
  - @fastkit/vue-utils@0.14.9

## 0.14.8

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.8

## 0.14.7

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.7

## 0.14.6

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.6

## 0.14.5

### Patch Changes

- Updated dependencies [[`811800c`](https://github.com/dadajam4/fastkit/commit/811800c8aec5dc1236a887e35aa846560b8c40f7)]:
  - @fastkit/vue-utils@0.14.5

## 0.14.4

### Patch Changes

- Updated dependencies [[`25885d2`](https://github.com/dadajam4/fastkit/commit/25885d2139c445478ce9aa7ff03539398f28cd55)]:
  - @fastkit/vue-utils@0.14.4

## 0.14.3

### Patch Changes

- [#122](https://github.com/dadajam4/fastkit/pull/122) [`d0c96fa`](https://github.com/dadajam4/fastkit/commit/d0c96faf96b6c91bcb8bc0b1ca9d22fc8ede303e) Thanks [@dadajam4](https://github.com/dadajam4)! - Update major and non-major packages

- Updated dependencies [[`d0c96fa`](https://github.com/dadajam4/fastkit/commit/d0c96faf96b6c91bcb8bc0b1ca9d22fc8ede303e)]:
  - @fastkit/cookies@0.13.3
  - @fastkit/helpers@0.13.3
  - @fastkit/ev@0.13.1
  - @fastkit/tiny-logger@0.13.3
  - @fastkit/vue-utils@0.14.3

## 0.14.2

### Patch Changes

- Updated dependencies [[`5b881b9`](https://github.com/dadajam4/fastkit/commit/5b881b94ce1852c12cc3c8f6954564d5235cba4d)]:
  - @fastkit/tiny-logger@0.13.2
  - @fastkit/helpers@0.13.2
  - @fastkit/cookies@0.13.2
  - @fastkit/vue-utils@0.14.2

## 0.14.1

### Patch Changes

- Updated dependencies [[`8e25df8`](https://github.com/dadajam4/fastkit/commit/8e25df840c83d63617f5f343939fc22abf06b4a0)]:
  - @fastkit/vue-utils@0.14.1

## 0.14.0

### Minor Changes

- [#39](https://github.com/dadajam4/fastkit/pull/39) [`40ee82f`](https://github.com/dadajam4/fastkit/commit/40ee82f4501b88e44ad9b67918df2237298493a0) Thanks [@dadajam4](https://github.com/dadajam4)! - Updated Vue to improve type support for slots, etc.
  This improvement is based on the following Vue.js 3.3 release

  <https://blog.vuejs.org/posts/vue-3-3>

### Patch Changes

- Updated dependencies [[`40ee82f`](https://github.com/dadajam4/fastkit/commit/40ee82f4501b88e44ad9b67918df2237298493a0)]:
  - @fastkit/vue-utils@0.14.0

## 0.13.1

### Patch Changes

- Updated dependencies [[`3ed3703a`](https://github.com/dadajam4/fastkit/commit/3ed3703aa9092bf47caed6ec192ef4d5a7621d34)]:
  - @fastkit/helpers@0.13.1
  - @fastkit/cookies@0.13.1
  - @fastkit/tiny-logger@0.13.1
  - @fastkit/vue-utils@0.13.1

## 0.13.0

### Minor Changes

- First Release in Repository Migration.
