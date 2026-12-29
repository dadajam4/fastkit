# @fastkit/vue-tiny-meta

## 1.2.4

### Patch Changes

- [#332](https://github.com/dadajam4/fastkit/pull/332) [`3763a46`](https://github.com/dadajam4/fastkit/commit/3763a468353c943f2ae2360b3b8baf9cd6ca6b15) Thanks [@dadajam4](https://github.com/dadajam4)! - Publish from GitHub Actions through npm trusted publishing

  **No functional change.** Releases are now authenticated by the GitHub Actions
  workflow that builds them instead of a long-lived npm token. Every package is
  released once so that npm can validate its new configuration.

- Updated dependencies [[`3763a46`](https://github.com/dadajam4/fastkit/commit/3763a468353c943f2ae2360b3b8baf9cd6ca6b15)]:
  - @fastkit/ts-tiny-meta@1.5.1

## 1.2.3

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
  - @fastkit/ts-tiny-meta@1.3.2

## 1.2.2

### Patch Changes

- [#175](https://github.com/dadajam4/fastkit/pull/175) [`05d8bb4`](https://github.com/dadajam4/fastkit/commit/05d8bb4385811b677e323d2137a6d0e8a65186c5) Thanks [@dadajam4](https://github.com/dadajam4)! - Update `magic-string` from 0.30.x to 1.1.0.

  No code changes were needed. magic-string 1.0.0 is a pure-ESM release — the CJS, UMD and IIFE builds were dropped and the type declarations are now generated from its TypeScript source — but the API is unchanged and `MagicString` is still exported as the default. Both packages already ship ESM only, so nothing about how they are consumed changes.

  Only append-style operations are used here (`appendLeft` in plugboy's env plugin, `append` in vue-tiny-meta's Vite plugin, both followed by `toString()` and `generateMap({ hires: true })`), so the 1.x fixes around replacement trimming and zero-length range moves do not apply. Emitted code and source maps were compared between 0.30.21 and 1.1.0 for both call shapes and are identical.

  Both packages are bumped together so a single magic-string major is installed rather than two side by side.

- Updated dependencies [[`05d8bb4`](https://github.com/dadajam4/fastkit/commit/05d8bb4385811b677e323d2137a6d0e8a65186c5)]:
  - @fastkit/ts-tiny-meta@1.3.1

## 1.2.1

### Patch Changes

- [`d63b1af`](https://github.com/dadajam4/fastkit/commit/d63b1af8bf1bb131590ff540af82428cc60aeb7e) Thanks [@dadajam4](https://github.com/dadajam4)! - Strip the dangling `//# sourceMappingURL=*.d.mts.map` comment from emitted declaration files.

  tsdown (rolldown) appends this comment to every `.d.(m)ts` it emits but does not emit the referenced declaration map, so consumers' editors/build tools fail to resolve it. plugboy now removes the comment during build — but only when the referenced map is genuinely absent, so it becomes a no-op automatically if a future tsdown starts emitting real declaration maps.

  Every package in this monorepo is built by plugboy, so this patch re-publishes them all with declaration files that no longer point at a missing map.

- [`cd79340`](https://github.com/dadajam4/fastkit/commit/cd793404582f7fca56798b8dc0e46eafa39bc91b) Thanks [@dadajam4](https://github.com/dadajam4)! - Move the Vite integration plugin to a dedicated `./vite` subpath export, and make the underlying Vite plugin an optional peer dependency.

  The `ViteVanillaExtractPlugin` / `ViteVuePlugin` / `ViteVueJSXPlugin` helpers are no longer exported from the package root — import them from `@fastkit/plugboy-<name>-plugin/vite` instead. Because of this split, the main entry no longer loads the underlying Vite plugin (`@vanilla-extract/vite-plugin`, `@vitejs/plugin-vue`, `@vitejs/plugin-vue-jsx`), so build-only consumers no longer pull it in. These Vite plugins moved from `dependencies` to optional `peerDependencies`; install the corresponding one yourself when using the `/vite` integration.

  `@fastkit/plugboy-vue-plugin`'s Vite helper was also renamed from `ViteVueJSXPlugin` to `ViteVuePlugin` (it wraps `@vitejs/plugin-vue`, not the JSX plugin).

  In addition, the supported `vite` peer dependency range is unified to `^6.0.0 || ^7.0.0 || ^8.0.0` across all Vite-related packages — dropping the untested `^5.0.0`, adding `^8.0.0`, and aligning `@fastkit/vue-tiny-meta` which previously omitted `^8.0.0`.

- Updated dependencies [[`d63b1af`](https://github.com/dadajam4/fastkit/commit/d63b1af8bf1bb131590ff540af82428cc60aeb7e), [`cd79340`](https://github.com/dadajam4/fastkit/commit/cd793404582f7fca56798b8dc0e46eafa39bc91b)]:
  - @fastkit/ts-tiny-meta@1.2.1

## 1.2.0

### Minor Changes

- [`b824e71`](https://github.com/dadajam4/fastkit/commit/b824e7136b57649d7958e257c21e8704267380e6) Thanks [@dadajam4](https://github.com/dadajam4)! - Release due to package bundler change. No functional changes included.

- Release accompanying the plugboy bundler migration (tsup → tsdown).

  No API changes are intended for this package. The minor bump exists because the package is rebuilt with the new bundler (tsdown / rolldown), and is published together so any incidental output differences are versioned explicitly.

### Patch Changes

- [`25602cb`](https://github.com/dadajam4/fastkit/commit/25602cbe1493cbeb10456b8b0e7680983d9e2ed7) Thanks [@dadajam4](https://github.com/dadajam4)! - Update dependencies and apply the associated fixes.

- Updated dependencies [[`b824e71`](https://github.com/dadajam4/fastkit/commit/b824e7136b57649d7958e257c21e8704267380e6), [`25602cb`](https://github.com/dadajam4/fastkit/commit/25602cbe1493cbeb10456b8b0e7680983d9e2ed7)]:
  - @fastkit/ts-tiny-meta@1.2.0

## 1.2.0-next.1

### Patch Changes

- Update dependencies and apply the associated fixes.

- Updated dependencies []:
  - @fastkit/ts-tiny-meta@1.2.0-next.1

## 1.2.0-next.0

### Minor Changes

- Release due to package bundler change. No functional changes included.

### Patch Changes

- Updated dependencies []:
  - @fastkit/ts-tiny-meta@1.2.0-next.0

## 1.1.0

### Minor Changes

- Updated major dependencies.

### Patch Changes

- Updated dependencies []:
  - @fastkit/ts-tiny-meta@1.1.0

## 1.0.0

### Major Changes

- [#153](https://github.com/dadajam4/fastkit/pull/153) [`2a9ac68`](https://github.com/dadajam4/fastkit/commit/2a9ac68653d4335d761d958a4061098218faaa0e) Thanks [@nkenji09](https://github.com/nkenji09)! - Now supports Vite 7 series

### Patch Changes

- Updated dependencies [[`2a9ac68`](https://github.com/dadajam4/fastkit/commit/2a9ac68653d4335d761d958a4061098218faaa0e)]:
  - @fastkit/ts-tiny-meta@1.0.0

## 1.0.0-next.0

### Major Changes

- [#153](https://github.com/dadajam4/fastkit/pull/153) [`c650b4a`](https://github.com/dadajam4/fastkit/commit/c650b4a3813c891b5e21c6dd68cac981ac01d465) Thanks [@nkenji09](https://github.com/nkenji09)! - Now supports Vite 7 series

### Patch Changes

- Updated dependencies [[`c650b4a`](https://github.com/dadajam4/fastkit/commit/c650b4a3813c891b5e21c6dd68cac981ac01d465)]:
  - @fastkit/ts-tiny-meta@1.0.0-next.0

## 0.4.0

### Minor Changes

- [#148](https://github.com/dadajam4/fastkit/pull/148) [`8b66410`](https://github.com/dadajam4/fastkit/commit/8b66410e3423016c76956f772b86426dec99a0e7) Thanks [@nkenji09](https://github.com/nkenji09)! - 依存パッケージのアップデートを行いました

### Patch Changes

- Updated dependencies [[`8b66410`](https://github.com/dadajam4/fastkit/commit/8b66410e3423016c76956f772b86426dec99a0e7)]:
  - @fastkit/ts-tiny-meta@0.3.0

## 0.3.4

### Patch Changes

- Dependency updates only.

- Updated dependencies []:
  - @fastkit/ts-tiny-meta@0.2.6

## 0.3.3

### Patch Changes

- Updated dependencies []:
  - @fastkit/ts-tiny-meta@0.2.5

## 0.3.2

### Patch Changes

- Updated dependencies.

- Updated dependencies []:
  - @fastkit/ts-tiny-meta@0.2.4

## 0.3.1

### Patch Changes

- Updated dependencies only.

- Updated dependencies []:
  - @fastkit/ts-tiny-meta@0.2.3

## 0.3.0

### Minor Changes

- Achieved compatibility with events from vue-doc-gen.

## 0.2.2

### Patch Changes

- Updated major dependencies.

- Updated dependencies []:
  - @fastkit/ts-tiny-meta@0.2.2

## 0.2.1

### Patch Changes

- Reverted the removal of the `main` field that was introduced in the previous release and restored support for the old `moduleResolution`.

- Updated dependencies []:
  - @fastkit/ts-tiny-meta@0.2.1

## 0.2.0

### Minor Changes

- This release includes no functional changes, but it contains the following important updates:
  - Now adheres to ES Modules and the latest TypeScript standards, and the output for the `main` field and `typesVersions` is no longer generated.

### Patch Changes

- Updated dependencies []:
  - @fastkit/ts-tiny-meta@0.2.0

## 0.1.12

### Patch Changes

- Refactored internal implementation due to a review of ESLint rules, with no changes to the specifications.

- Updated dependencies []:
  - @fastkit/ts-tiny-meta@0.1.8

## 0.1.11

### Patch Changes

- Added a helper for generating resolvers filtered by package or component scope.

## 0.1.10

### Patch Changes

- Improved the ability to extract the following type information:
  - In the `@vue-tiny-meta` annotation, now captures component type information generated by assignment expressions or factories.
  - When specifying a function as the first argument in `defineComponent`, now captures component type information.

## 0.1.9

### Patch Changes

- Updated dependencies []:
  - @fastkit/ts-tiny-meta@0.1.7

## 0.1.8

### Patch Changes

- [#122](https://github.com/dadajam4/fastkit/pull/122) [`d0c96fa`](https://github.com/dadajam4/fastkit/commit/d0c96faf96b6c91bcb8bc0b1ca9d22fc8ede303e) Thanks [@dadajam4](https://github.com/dadajam4)! - Update major and non-major packages

- Updated dependencies [[`d0c96fa`](https://github.com/dadajam4/fastkit/commit/d0c96faf96b6c91bcb8bc0b1ca9d22fc8ede303e)]:
  - @fastkit/ts-tiny-meta@0.1.6

## 0.1.7

### Patch Changes

- Updated dependencies [[`5b881b9`](https://github.com/dadajam4/fastkit/commit/5b881b94ce1852c12cc3c8f6954564d5235cba4d)]:
  - @fastkit/ts-tiny-meta@0.1.5

## 0.1.6

### Patch Changes

- [#89](https://github.com/dadajam4/fastkit/pull/89) [`769a090`](https://github.com/dadajam4/fastkit/commit/769a090e7ea4f6129d2b3a4bd8529431f439a3bc) Thanks [@dadajam4](https://github.com/dadajam4)! - Fixed incorrect detection of event information when resolving meta information.

## 0.1.5

### Patch Changes

- [#87](https://github.com/dadajam4/fastkit/pull/87) [`607f072`](https://github.com/dadajam4/fastkit/commit/607f072fb30d470ca365ce474f72aebdc39a6ff6) Thanks [@dadajam4](https://github.com/dadajam4)! - Component overviews can now be referenced during type customization.

- [#87](https://github.com/dadajam4/fastkit/pull/87) [`607f072`](https://github.com/dadajam4/fastkit/commit/607f072fb30d470ca365ce474f72aebdc39a6ff6) Thanks [@dadajam4](https://github.com/dadajam4)! - Fixed property ignore not working.

## 0.1.4

### Patch Changes

- [#85](https://github.com/dadajam4/fastkit/pull/85) [`5b6ae18`](https://github.com/dadajam4/fastkit/commit/5b6ae184ca4bf60b846bdbfa905d7ecd506de336) Thanks [@dadajam4](https://github.com/dadajam4)! - Component overviews can now be referenced during type customization.

## 0.1.3

### Patch Changes

- [#83](https://github.com/dadajam4/fastkit/pull/83) [`77cb4b0`](https://github.com/dadajam4/fastkit/commit/77cb4b04367d755f94ec96db1bdd92e81cbb1033) Thanks [@dadajam4](https://github.com/dadajam4)! - Source file paths have been added to various meta information, and hooks can be set to customize the content.

## 0.1.2

### Patch Changes

- Updated dependencies [[`53af680`](https://github.com/dadajam4/fastkit/commit/53af680b854d7f5f86c36f1ab51e43043f49eaa5)]:
  - @fastkit/ts-tiny-meta@0.1.4

## 0.1.1

### Patch Changes

- [#47](https://github.com/dadajam4/fastkit/pull/47) [`84602ce`](https://github.com/dadajam4/fastkit/commit/84602ce0512c744d0e9e1e7a8f78acf383e03076) Thanks [@dadajam4](https://github.com/dadajam4)! - Several behavior and display fixes have been made.

- Updated dependencies [[`84602ce`](https://github.com/dadajam4/fastkit/commit/84602ce0512c744d0e9e1e7a8f78acf383e03076)]:
  - @fastkit/ts-tiny-meta@0.1.3

## 0.1.0

### Minor Changes

- [#45](https://github.com/dadajam4/fastkit/pull/45) [`c6aee31`](https://github.com/dadajam4/fastkit/commit/c6aee31d3393bc07bdca5a08e04919e847932698) Thanks [@dadajam4](https://github.com/dadajam4)! - first release

### Patch Changes

- Updated dependencies [[`c6aee31`](https://github.com/dadajam4/fastkit/commit/c6aee31d3393bc07bdca5a08e04919e847932698)]:
  - @fastkit/ts-tiny-meta@0.1.2
