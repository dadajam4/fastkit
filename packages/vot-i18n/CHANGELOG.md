# @fastkit/vot-i18n

## 6.0.1

### Patch Changes

- [#332](https://github.com/dadajam4/fastkit/pull/332) [`3763a46`](https://github.com/dadajam4/fastkit/commit/3763a468353c943f2ae2360b3b8baf9cd6ca6b15) Thanks [@dadajam4](https://github.com/dadajam4)! - Publish from GitHub Actions through npm trusted publishing

  **No functional change.** Releases are now authenticated by the GitHub Actions
  workflow that builds them instead of a long-lived npm token. Every package is
  released once so that npm can validate its new configuration.

- Updated dependencies [[`3763a46`](https://github.com/dadajam4/fastkit/commit/3763a468353c943f2ae2360b3b8baf9cd6ca6b15)]:
  - @fastkit/accept-language@1.0.1
  - @fastkit/vue-i18n@1.0.2

## 6.0.0

### Major Changes

- [#269](https://github.com/dadajam4/fastkit/pull/269) [`95973b0`](https://github.com/dadajam4/fastkit/commit/95973b04d175bec2d1cb8c233a261d9ee43b53b1) Thanks [@dadajam4](https://github.com/dadajam4)! - Read the request through the web-standard `Headers`, and require `@fastkit/vot` 2.

  The SSR context now carries a `Request` rather than a Node `IncomingMessage`, so language negotiation reads its header the web way:

  ```diff
  -request.headers['accept-language']
  +request.headers.get('accept-language')
  ```

  Nothing else changes here. `ctx.cookies` and `ctx.request` keep their names, and the strategy storage is untouched. What moves is the floor: a project still on vot 1 cannot take this version.

### Patch Changes

- Updated dependencies [[`95973b0`](https://github.com/dadajam4/fastkit/commit/95973b04d175bec2d1cb8c233a261d9ee43b53b1), [`711affa`](https://github.com/dadajam4/fastkit/commit/711affa81c96f1f4ff6f80aa819998f3c2d32d74)]:
  - @fastkit/vot@2.0.0
  - @fastkit/vue-i18n@1.0.1

## 5.3.4

### Patch Changes

- Updated dependencies [[`023bebd`](https://github.com/dadajam4/fastkit/commit/023bebd6352f4bb18e6944dc72d2fd52e233e411)]:
  - @fastkit/accept-language@1.0.0
  - @fastkit/vue-i18n@1.0.0

## 5.3.3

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

## 5.3.2

### Patch Changes

- [#175](https://github.com/dadajam4/fastkit/pull/175) [`05d8bb4`](https://github.com/dadajam4/fastkit/commit/05d8bb4385811b677e323d2137a6d0e8a65186c5) Thanks [@dadajam4](https://github.com/dadajam4)! - Rebuild with the updated toolchain. No functional changes.

  `tsdown` moved from 0.22.3 to 0.22.14 (and with it rolldown from 1.1.3 to 1.2.0), which changes the emitted output even for packages whose sources are untouched — rolldown hoists some expressions into local bindings, and declaration printing differs in where it wraps lines. Comparing every `dist` file against `main`, built twice per side to filter out the known non-reproducible declaration output, 56 packages differ across 59 `.d.mts`, 26 `.map`, 18 `.mjs` and 1 `.css` file, all of them incidental.

  A few packages here also carry a refreshed dependency range — `fs-extra` 11.4.0, `typescript-eslint` 8.65.0, `eslint-plugin-vue` 10.10.0, `@vanilla-extract/rollup-plugin` 1.5.4. Each stays within the major the previous range already allowed, so resolution does not change for anyone; the declarations are just brought back in line.

  These are published together so the incidental output differences are versioned explicitly, rather than riding along unannounced in whatever release happens to touch these packages next.

- Updated dependencies [[`05d8bb4`](https://github.com/dadajam4/fastkit/commit/05d8bb4385811b677e323d2137a6d0e8a65186c5)]:
  - @fastkit/vue-i18n@0.17.3

## 5.3.1

### Patch Changes

- [`d63b1af`](https://github.com/dadajam4/fastkit/commit/d63b1af8bf1bb131590ff540af82428cc60aeb7e) Thanks [@dadajam4](https://github.com/dadajam4)! - Strip the dangling `//# sourceMappingURL=*.d.mts.map` comment from emitted declaration files.

  tsdown (rolldown) appends this comment to every `.d.(m)ts` it emits but does not emit the referenced declaration map, so consumers' editors/build tools fail to resolve it. plugboy now removes the comment during build — but only when the referenced map is genuinely absent, so it becomes a no-op automatically if a future tsdown starts emitting real declaration maps.

  Every package in this monorepo is built by plugboy, so this patch re-publishes them all with declaration files that no longer point at a missing map.

- Updated dependencies [[`d63b1af`](https://github.com/dadajam4/fastkit/commit/d63b1af8bf1bb131590ff540af82428cc60aeb7e)]:
  - @fastkit/accept-language@0.16.1
  - @fastkit/vue-i18n@0.17.1

## 5.3.0

### Minor Changes

- [`b824e71`](https://github.com/dadajam4/fastkit/commit/b824e7136b57649d7958e257c21e8704267380e6) Thanks [@dadajam4](https://github.com/dadajam4)! - Release due to package bundler change. No functional changes included.

- Release accompanying the plugboy bundler migration (tsup → tsdown).

  No API changes are intended for this package. The minor bump exists because the package is rebuilt with the new bundler (tsdown / rolldown), and is published together so any incidental output differences are versioned explicitly.

### Patch Changes

- [`25602cb`](https://github.com/dadajam4/fastkit/commit/25602cbe1493cbeb10456b8b0e7680983d9e2ed7) Thanks [@dadajam4](https://github.com/dadajam4)! - Update dependencies and apply the associated fixes.

- Updated dependencies [[`b824e71`](https://github.com/dadajam4/fastkit/commit/b824e7136b57649d7958e257c21e8704267380e6), [`25602cb`](https://github.com/dadajam4/fastkit/commit/25602cbe1493cbeb10456b8b0e7680983d9e2ed7)]:
  - @fastkit/accept-language@0.16.0
  - @fastkit/vue-i18n@0.17.0

## 5.3.0-next.1

### Patch Changes

- Update dependencies and apply the associated fixes.

- Updated dependencies []:
  - @fastkit/accept-language@0.16.0-next.1
  - @fastkit/vue-i18n@0.17.0-next.1

## 5.3.0-next.0

### Minor Changes

- Release due to package bundler change. No functional changes included.

### Patch Changes

- Updated dependencies []:
  - @fastkit/accept-language@0.16.0-next.0
  - @fastkit/vue-i18n@0.17.0-next.0
  - @fastkit/vot@1.3.0-next.0

## 5.2.0

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-i18n@0.16.0
  - @fastkit/vot@1.2.0

## 5.1.0

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-i18n@0.15.0
  - @fastkit/vot@1.1.0
  - @fastkit/accept-language@0.15.0

## 5.0.0

### Patch Changes

- Updated dependencies [[`2a9ac68`](https://github.com/dadajam4/fastkit/commit/2a9ac68653d4335d761d958a4061098218faaa0e)]:
  - @fastkit/vot@1.0.0

## 5.0.0-next.0

### Patch Changes

- Updated dependencies [[`c650b4a`](https://github.com/dadajam4/fastkit/commit/c650b4a3813c891b5e21c6dd68cac981ac01d465)]:
  - @fastkit/vot@1.0.0-next.0

## 4.1.3

### Patch Changes

- Updated dependencies []:
  - @fastkit/vot@0.17.3
  - @fastkit/vue-i18n@0.14.13

## 4.1.2

### Patch Changes

- Updated dependencies []:
  - @fastkit/vot@0.17.2
  - @fastkit/vue-i18n@0.14.12

## 4.1.1

### Patch Changes

- **Fixed**: Warning shown when slot functions were executed outside of their rendering scope.

- Updated dependencies []:
  - @fastkit/vot@0.17.1
  - @fastkit/vue-i18n@0.14.11

## 4.1.0

### Patch Changes

- Updated dependencies [[`8b66410`](https://github.com/dadajam4/fastkit/commit/8b66410e3423016c76956f772b86426dec99a0e7)]:
  - @fastkit/vot@0.17.0

## 4.0.13

### Patch Changes

- Updated dependencies []:
  - @fastkit/vot@0.16.13
  - @fastkit/vue-i18n@0.14.10

## 4.0.12

### Patch Changes

- Updated dependencies []:
  - @fastkit/vot@0.16.12
  - @fastkit/vue-i18n@0.14.9
  - @fastkit/accept-language@0.14.5

## 4.0.11

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-i18n@0.14.8
  - @fastkit/vot@0.16.11

## 4.0.10

### Patch Changes

- Updated dependencies []:
  - @fastkit/vot@0.16.10

## 4.0.9

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-i18n@0.14.7
  - @fastkit/vot@0.16.9

## 4.0.8

### Patch Changes

- Updated dependencies [[`38c99c8`](https://github.com/dadajam4/fastkit/commit/38c99c8d34c434a4acd1df802453b1009cc4009b)]:
  - @fastkit/vot@0.16.8

## 4.0.7

### Patch Changes

- Updated dependencies []:
  - @fastkit/vot@0.16.7
  - @fastkit/vue-i18n@0.14.6

## 4.0.6

### Patch Changes

- Updated dependencies []:
  - @fastkit/accept-language@0.14.4
  - @fastkit/vot@0.16.6
  - @fastkit/vue-i18n@0.14.5

## 4.0.5

### Patch Changes

- Updated dependencies []:
  - @fastkit/accept-language@0.14.3
  - @fastkit/vot@0.16.5
  - @fastkit/vue-i18n@0.14.4

## 4.0.4

### Patch Changes

- Updated dependencies []:
  - @fastkit/accept-language@0.14.2
  - @fastkit/vot@0.16.4
  - @fastkit/vue-i18n@0.14.3

## 4.0.3

### Patch Changes

- Updated dependencies []:
  - @fastkit/vot@0.16.3
  - @fastkit/vue-i18n@0.14.2

## 4.0.2

### Patch Changes

- Updated dependencies []:
  - @fastkit/vot@0.16.2

## 4.0.1

### Patch Changes

- Reverted the removal of the `main` field that was introduced in the previous release and restored support for the old `moduleResolution`.

- Updated dependencies []:
  - @fastkit/accept-language@0.14.1
  - @fastkit/vue-i18n@0.14.1
  - @fastkit/vot@0.16.1

## 4.0.0

### Minor Changes

- This release includes no functional changes, but it contains the following important updates:
  - Now adheres to ES Modules and the latest TypeScript standards, and the output for the `main` field and `typesVersions` is no longer generated.

### Patch Changes

- Updated dependencies []:
  - @fastkit/vot@0.16.0
  - @fastkit/accept-language@0.14.0
  - @fastkit/vue-i18n@0.14.0

## 3.0.17

### Patch Changes

- Updated dependencies []:
  - @fastkit/accept-language@0.13.8
  - @fastkit/vue-i18n@0.13.19
  - @fastkit/vot@0.15.17

## 3.0.16

### Patch Changes

- Updated dependencies []:
  - @fastkit/vot@0.15.16
  - @fastkit/vue-i18n@0.13.18

## 3.0.15

### Patch Changes

- Updated dependencies []:
  - @fastkit/vot@0.15.15
  - @fastkit/vue-i18n@0.13.17

## 3.0.14

### Patch Changes

- Updated dependencies []:
  - @fastkit/vot@0.15.14
  - @fastkit/vue-i18n@0.13.16

## 3.0.13

### Patch Changes

- Updated dependencies []:
  - @fastkit/vot@0.15.13
  - @fastkit/vue-i18n@0.13.15

## 3.0.12

### Patch Changes

- Updated dependencies []:
  - @fastkit/accept-language@0.13.7
  - @fastkit/vot@0.15.12
  - @fastkit/vue-i18n@0.13.14

## 3.0.11

### Patch Changes

- Updated dependencies []:
  - @fastkit/accept-language@0.13.6
  - @fastkit/vot@0.15.11
  - @fastkit/vue-i18n@0.13.13

## 3.0.10

### Patch Changes

- Updated dependencies []:
  - @fastkit/accept-language@0.13.5
  - @fastkit/vot@0.15.10
  - @fastkit/vue-i18n@0.13.12

## 3.0.9

### Patch Changes

- Updated dependencies []:
  - @fastkit/accept-language@0.13.4
  - @fastkit/vot@0.15.9
  - @fastkit/vue-i18n@0.13.11

## 3.0.8

### Patch Changes

- Updated dependencies []:
  - @fastkit/vot@0.15.8
  - @fastkit/vue-i18n@0.13.10

## 3.0.7

### Patch Changes

- Updated dependencies []:
  - @fastkit/vot@0.15.7
  - @fastkit/vue-i18n@0.13.9

## 3.0.6

### Patch Changes

- Updated dependencies []:
  - @fastkit/vot@0.15.6
  - @fastkit/vue-i18n@0.13.8

## 3.0.5

### Patch Changes

- Updated dependencies []:
  - @fastkit/vot@0.15.5
  - @fastkit/vue-i18n@0.13.7

## 3.0.4

### Patch Changes

- Updated dependencies []:
  - @fastkit/vot@0.15.4
  - @fastkit/vue-i18n@0.13.6

## 3.0.3

### Patch Changes

- [#122](https://github.com/dadajam4/fastkit/pull/122) [`d0c96fa`](https://github.com/dadajam4/fastkit/commit/d0c96faf96b6c91bcb8bc0b1ca9d22fc8ede303e) Thanks [@dadajam4](https://github.com/dadajam4)! - Update major and non-major packages

- Updated dependencies [[`d0c96fa`](https://github.com/dadajam4/fastkit/commit/d0c96faf96b6c91bcb8bc0b1ca9d22fc8ede303e)]:
  - @fastkit/vot@0.15.3
  - @fastkit/accept-language@0.13.3
  - @fastkit/vue-i18n@0.13.5

## 3.0.2

### Patch Changes

- Updated dependencies [[`5b881b9`](https://github.com/dadajam4/fastkit/commit/5b881b94ce1852c12cc3c8f6954564d5235cba4d)]:
  - @fastkit/vot@0.15.2
  - @fastkit/vue-i18n@0.13.4
  - @fastkit/accept-language@0.13.2

## 3.0.1

### Patch Changes

- Updated dependencies []:
  - @fastkit/vot@0.15.1
  - @fastkit/vue-i18n@0.13.3

## 3.0.0

### Patch Changes

- Updated dependencies [[`326fa29`](https://github.com/dadajam4/fastkit/commit/326fa29bf34fe8501be6c5a4fa190244d1068090)]:
  - @fastkit/vot@0.15.0

## 2.0.0

### Patch Changes

- Updated dependencies [[`40ee82f`](https://github.com/dadajam4/fastkit/commit/40ee82f4501b88e44ad9b67918df2237298493a0), [`40ee82f`](https://github.com/dadajam4/fastkit/commit/40ee82f4501b88e44ad9b67918df2237298493a0)]:
  - @fastkit/vot@0.14.0
  - @fastkit/vue-i18n@0.13.2

## 1.0.2

### Patch Changes

- Updated dependencies []:
  - @fastkit/accept-language@0.13.1
  - @fastkit/vot@0.13.2
  - @fastkit/vue-i18n@0.13.1

## 1.0.1

### Patch Changes

- Updated dependencies [[`9ac30980`](https://github.com/dadajam4/fastkit/commit/9ac30980a5ee468ae151a2c9fa1f0c5736e488d1)]:
  - @fastkit/vot@0.13.1

## 1.0.0

### Minor Changes

- First Release in Repository Migration.
