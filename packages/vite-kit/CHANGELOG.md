# @fastkit/vite-kit

## 1.4.4

### Patch Changes

- [#332](https://github.com/dadajam4/fastkit/pull/332) [`3763a46`](https://github.com/dadajam4/fastkit/commit/3763a468353c943f2ae2360b3b8baf9cd6ca6b15) Thanks [@dadajam4](https://github.com/dadajam4)! - Publish from GitHub Actions through npm trusted publishing

  **No functional change.** Releases are now authenticated by the GitHub Actions
  workflow that builds them instead of a long-lived npm token. Every package is
  released once so that npm can validate its new configuration.

- Updated dependencies [[`3763a46`](https://github.com/dadajam4/fastkit/commit/3763a468353c943f2ae2360b3b8baf9cd6ca6b15)]:
  - @fastkit/color-scheme-gen@1.4.1
  - @fastkit/hashed-sync@1.0.1
  - @fastkit/helpers@1.1.1
  - @fastkit/icon-font-gen@1.0.3
  - @fastkit/media-match-gen@1.3.4
  - @fastkit/node-util@1.0.1
  - @fastkit/sprite-images@1.2.5
  - @fastkit/tiny-logger@1.1.1

## 1.4.3

### Patch Changes

- Updated dependencies [[`023bebd`](https://github.com/dadajam4/fastkit/commit/023bebd6352f4bb18e6944dc72d2fd52e233e411)]:
  - @fastkit/hashed-sync@1.0.0
  - @fastkit/helpers@1.0.0
  - @fastkit/node-util@1.0.0
  - @fastkit/tiny-logger@1.0.0
  - @fastkit/color-scheme-gen@1.3.3
  - @fastkit/icon-font-gen@1.0.2
  - @fastkit/media-match-gen@1.3.3
  - @fastkit/sprite-images@1.2.4

## 1.4.2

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
  - @fastkit/color-scheme-gen@1.3.1
  - @fastkit/hashed-sync@0.16.3
  - @fastkit/icon-font-gen@1.0.1
  - @fastkit/media-match-gen@1.3.1
  - @fastkit/node-util@0.17.1
  - @fastkit/sprite-images@1.2.3

## 1.4.1

### Patch Changes

- Updated dependencies [[`71bba8f`](https://github.com/dadajam4/fastkit/commit/71bba8fdfb1dbaeb0f337814c0f067402f294cb5)]:
  - @fastkit/icon-font-gen@1.0.0

## 1.4.0

### Minor Changes

- [#199](https://github.com/dadajam4/fastkit/pull/199) [`a879812`](https://github.com/dadajam4/fastkit/commit/a8798127ed358898d3e7315d54fff9f6d61e5838) Thanks [@dadajam4](https://github.com/dadajam4)! - Pass `runtimeModule` through to the color-scheme and media-match generators.

  `colorSchemeVitePlugin` and `mediaMatchVitePlugin` now accept `runtimeModule` and forward it. `iconFontVitePlugin` already did, since its options extend `IconFontOptions`.

  The option decides which module the generated code imports from and augments. It defaults to the leaf runtime package, so nothing changes unless you set it.

### Patch Changes

- Updated dependencies [[`a879812`](https://github.com/dadajam4/fastkit/commit/a8798127ed358898d3e7315d54fff9f6d61e5838), [`d224120`](https://github.com/dadajam4/fastkit/commit/d224120639a248468c69d83f2791983cb61c248c), [`cb976bf`](https://github.com/dadajam4/fastkit/commit/cb976bf88268aca5d6101377644ec328e5730c02), [`a879812`](https://github.com/dadajam4/fastkit/commit/a8798127ed358898d3e7315d54fff9f6d61e5838), [`a879812`](https://github.com/dadajam4/fastkit/commit/a8798127ed358898d3e7315d54fff9f6d61e5838), [`0c77aba`](https://github.com/dadajam4/fastkit/commit/0c77aba5e0256661de80a6e8c1f49515a73ea795), [`0c77aba`](https://github.com/dadajam4/fastkit/commit/0c77aba5e0256661de80a6e8c1f49515a73ea795), [`cb976bf`](https://github.com/dadajam4/fastkit/commit/cb976bf88268aca5d6101377644ec328e5730c02)]:
  - @fastkit/color-scheme-gen@1.3.0
  - @fastkit/helpers@0.17.0
  - @fastkit/icon-font-gen@0.16.3
  - @fastkit/media-match-gen@1.3.0
  - @fastkit/node-util@0.17.0
  - @fastkit/tiny-logger@0.16.3

## 1.3.1

### Patch Changes

- [`d63b1af`](https://github.com/dadajam4/fastkit/commit/d63b1af8bf1bb131590ff540af82428cc60aeb7e) Thanks [@dadajam4](https://github.com/dadajam4)! - Strip the dangling `//# sourceMappingURL=*.d.mts.map` comment from emitted declaration files.

  tsdown (rolldown) appends this comment to every `.d.(m)ts` it emits but does not emit the referenced declaration map, so consumers' editors/build tools fail to resolve it. plugboy now removes the comment during build — but only when the referenced map is genuinely absent, so it becomes a no-op automatically if a future tsdown starts emitting real declaration maps.

  Every package in this monorepo is built by plugboy, so this patch re-publishes them all with declaration files that no longer point at a missing map.

- [`cd79340`](https://github.com/dadajam4/fastkit/commit/cd793404582f7fca56798b8dc0e46eafa39bc91b) Thanks [@dadajam4](https://github.com/dadajam4)! - Move the Vite integration plugin to a dedicated `./vite` subpath export, and make the underlying Vite plugin an optional peer dependency.

  The `ViteVanillaExtractPlugin` / `ViteVuePlugin` / `ViteVueJSXPlugin` helpers are no longer exported from the package root — import them from `@fastkit/plugboy-<name>-plugin/vite` instead. Because of this split, the main entry no longer loads the underlying Vite plugin (`@vanilla-extract/vite-plugin`, `@vitejs/plugin-vue`, `@vitejs/plugin-vue-jsx`), so build-only consumers no longer pull it in. These Vite plugins moved from `dependencies` to optional `peerDependencies`; install the corresponding one yourself when using the `/vite` integration.

  `@fastkit/plugboy-vue-plugin`'s Vite helper was also renamed from `ViteVueJSXPlugin` to `ViteVuePlugin` (it wraps `@vitejs/plugin-vue`, not the JSX plugin).

  In addition, the supported `vite` peer dependency range is unified to `^6.0.0 || ^7.0.0 || ^8.0.0` across all Vite-related packages — dropping the untested `^5.0.0`, adding `^8.0.0`, and aligning `@fastkit/vue-tiny-meta` which previously omitted `^8.0.0`.

- Updated dependencies [[`d63b1af`](https://github.com/dadajam4/fastkit/commit/d63b1af8bf1bb131590ff540af82428cc60aeb7e)]:
  - @fastkit/color-scheme-gen@1.2.1
  - @fastkit/hashed-sync@0.16.1
  - @fastkit/helpers@0.16.1
  - @fastkit/icon-font-gen@0.16.1
  - @fastkit/media-match-gen@1.2.1
  - @fastkit/node-util@0.16.1
  - @fastkit/sprite-images@1.2.1
  - @fastkit/tiny-logger@0.16.1

## 1.3.0

### Minor Changes

- [`b824e71`](https://github.com/dadajam4/fastkit/commit/b824e7136b57649d7958e257c21e8704267380e6) Thanks [@dadajam4](https://github.com/dadajam4)! - Release due to package bundler change. No functional changes included.

- Release accompanying the plugboy bundler migration (tsup → tsdown).

  No API changes are intended for this package. The minor bump exists because the package is rebuilt with the new bundler (tsdown / rolldown), and is published together so any incidental output differences are versioned explicitly.

### Patch Changes

- [`25602cb`](https://github.com/dadajam4/fastkit/commit/25602cbe1493cbeb10456b8b0e7680983d9e2ed7) Thanks [@dadajam4](https://github.com/dadajam4)! - Update dependencies and apply the associated fixes.

- Updated dependencies [[`b824e71`](https://github.com/dadajam4/fastkit/commit/b824e7136b57649d7958e257c21e8704267380e6), [`25602cb`](https://github.com/dadajam4/fastkit/commit/25602cbe1493cbeb10456b8b0e7680983d9e2ed7)]:
  - @fastkit/color-scheme-gen@1.2.0
  - @fastkit/media-match-gen@1.2.0
  - @fastkit/icon-font-gen@0.16.0
  - @fastkit/sprite-images@1.2.0
  - @fastkit/hashed-sync@0.16.0
  - @fastkit/tiny-logger@0.16.0
  - @fastkit/node-util@0.16.0
  - @fastkit/helpers@0.16.0

## 1.3.0-next.1

### Patch Changes

- Update dependencies and apply the associated fixes.

- Updated dependencies []:
  - @fastkit/color-scheme-gen@1.2.0-next.1
  - @fastkit/media-match-gen@1.2.0-next.1
  - @fastkit/icon-font-gen@0.16.0-next.1
  - @fastkit/sprite-images@1.2.0-next.1
  - @fastkit/hashed-sync@0.16.0-next.1
  - @fastkit/tiny-logger@0.16.0-next.1
  - @fastkit/node-util@0.16.0-next.1
  - @fastkit/helpers@0.16.0-next.1

## 1.3.0-next.0

### Minor Changes

- Release due to package bundler change. No functional changes included.

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme-gen@1.2.0-next.0
  - @fastkit/media-match-gen@1.2.0-next.0
  - @fastkit/icon-font-gen@0.16.0-next.0
  - @fastkit/sprite-images@1.2.0-next.0
  - @fastkit/hashed-sync@0.16.0-next.0
  - @fastkit/tiny-logger@0.16.0-next.0
  - @fastkit/node-util@0.16.0-next.0
  - @fastkit/helpers@0.16.0-next.0

## 1.2.0

### Minor Changes

- Updated major dependencies.

## 1.1.0

### Minor Changes

- Updated major dependencies.

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme-gen@1.1.0
  - @fastkit/media-match-gen@1.1.0
  - @fastkit/icon-font-gen@0.15.0
  - @fastkit/sprite-images@1.1.0
  - @fastkit/hashed-sync@0.15.0
  - @fastkit/node-util@0.15.0
  - @fastkit/helpers@0.15.0
  - @fastkit/tiny-logger@0.15.0

## 1.0.0

### Major Changes

- [#153](https://github.com/dadajam4/fastkit/pull/153) [`2a9ac68`](https://github.com/dadajam4/fastkit/commit/2a9ac68653d4335d761d958a4061098218faaa0e) Thanks [@nkenji09](https://github.com/nkenji09)! - Now supports Vite 7 series

### Patch Changes

- Updated dependencies [[`2a9ac68`](https://github.com/dadajam4/fastkit/commit/2a9ac68653d4335d761d958a4061098218faaa0e)]:
  - @fastkit/color-scheme-gen@1.0.0
  - @fastkit/media-match-gen@1.0.0
  - @fastkit/sprite-images@1.0.0

## 1.0.0-next.0

### Major Changes

- [#153](https://github.com/dadajam4/fastkit/pull/153) [`c650b4a`](https://github.com/dadajam4/fastkit/commit/c650b4a3813c891b5e21c6dd68cac981ac01d465) Thanks [@nkenji09](https://github.com/nkenji09)! - Now supports Vite 7 series

### Patch Changes

- Updated dependencies [[`c650b4a`](https://github.com/dadajam4/fastkit/commit/c650b4a3813c891b5e21c6dd68cac981ac01d465)]:
  - @fastkit/color-scheme-gen@1.0.0-next.0
  - @fastkit/media-match-gen@1.0.0-next.0
  - @fastkit/sprite-images@1.0.0-next.0

## 0.15.0

### Minor Changes

- [#148](https://github.com/dadajam4/fastkit/pull/148) [`8b66410`](https://github.com/dadajam4/fastkit/commit/8b66410e3423016c76956f772b86426dec99a0e7) Thanks [@nkenji09](https://github.com/nkenji09)! - 依存パッケージのアップデートを行いました

## 0.14.13

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme-gen@0.14.13
  - @fastkit/node-util@0.14.11
  - @fastkit/helpers@0.14.5
  - @fastkit/icon-font-gen@0.14.13
  - @fastkit/media-match-gen@0.14.13
  - @fastkit/tiny-logger@0.14.5
  - @fastkit/hashed-sync@0.14.6
  - @fastkit/sprite-images@0.14.6

## 0.14.12

### Patch Changes

- Updated dependencies []:
  - @fastkit/node-util@0.14.10
  - @fastkit/color-scheme-gen@0.14.12
  - @fastkit/icon-font-gen@0.14.12
  - @fastkit/media-match-gen@0.14.12

## 0.14.11

### Patch Changes

- Updated dependencies.

- Updated dependencies []:
  - @fastkit/hashed-sync@0.14.5
  - @fastkit/node-util@0.14.9
  - @fastkit/color-scheme-gen@0.14.11
  - @fastkit/icon-font-gen@0.14.11
  - @fastkit/media-match-gen@0.14.11

## 0.14.10

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme-gen@0.14.10
  - @fastkit/icon-font-gen@0.14.10
  - @fastkit/media-match-gen@0.14.10

## 0.14.9

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.14.4
  - @fastkit/icon-font-gen@0.14.9
  - @fastkit/tiny-logger@0.14.4
  - @fastkit/color-scheme-gen@0.14.9
  - @fastkit/hashed-sync@0.14.4
  - @fastkit/media-match-gen@0.14.9
  - @fastkit/node-util@0.14.8
  - @fastkit/sprite-images@0.14.5

## 0.14.8

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.14.3
  - @fastkit/icon-font-gen@0.14.8
  - @fastkit/tiny-logger@0.14.3
  - @fastkit/color-scheme-gen@0.14.8
  - @fastkit/hashed-sync@0.14.3
  - @fastkit/media-match-gen@0.14.8
  - @fastkit/node-util@0.14.7
  - @fastkit/sprite-images@0.14.4

## 0.14.7

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.14.2
  - @fastkit/icon-font-gen@0.14.7
  - @fastkit/tiny-logger@0.14.2
  - @fastkit/color-scheme-gen@0.14.7
  - @fastkit/hashed-sync@0.14.2
  - @fastkit/media-match-gen@0.14.7
  - @fastkit/node-util@0.14.6
  - @fastkit/sprite-images@0.14.3

## 0.14.6

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme-gen@0.14.6
  - @fastkit/icon-font-gen@0.14.6
  - @fastkit/media-match-gen@0.14.6

## 0.14.5

### Patch Changes

- Updated major dependencies.

- Updated dependencies []:
  - @fastkit/icon-font-gen@0.14.5
  - @fastkit/sprite-images@0.14.2
  - @fastkit/node-util@0.14.5
  - @fastkit/color-scheme-gen@0.14.5
  - @fastkit/media-match-gen@0.14.5

## 0.14.4

### Patch Changes

- Updated dependencies []:
  - @fastkit/node-util@0.14.4
  - @fastkit/color-scheme-gen@0.14.4
  - @fastkit/icon-font-gen@0.14.4
  - @fastkit/media-match-gen@0.14.4

## 0.14.3

### Patch Changes

- Updated dependencies []:
  - @fastkit/node-util@0.14.3
  - @fastkit/color-scheme-gen@0.14.3
  - @fastkit/icon-font-gen@0.14.3
  - @fastkit/media-match-gen@0.14.3

## 0.14.2

### Patch Changes

- Updated dependencies []:
  - @fastkit/node-util@0.14.2
  - @fastkit/color-scheme-gen@0.14.2
  - @fastkit/icon-font-gen@0.14.2
  - @fastkit/media-match-gen@0.14.2

## 0.14.1

### Patch Changes

- Reverted the removal of the `main` field that was introduced in the previous release and restored support for the old `moduleResolution`.

- Updated dependencies []:
  - @fastkit/color-scheme-gen@0.14.1
  - @fastkit/media-match-gen@0.14.1
  - @fastkit/icon-font-gen@0.14.1
  - @fastkit/sprite-images@0.14.1
  - @fastkit/hashed-sync@0.14.1
  - @fastkit/tiny-logger@0.14.1
  - @fastkit/node-util@0.14.1
  - @fastkit/helpers@0.14.1

## 0.14.0

### Minor Changes

- This release includes no functional changes, but it contains the following important updates:
  - Now adheres to ES Modules and the latest TypeScript standards, and the output for the `main` field and `typesVersions` is no longer generated.

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme-gen@0.14.0
  - @fastkit/media-match-gen@0.14.0
  - @fastkit/icon-font-gen@0.14.0
  - @fastkit/sprite-images@0.14.0
  - @fastkit/hashed-sync@0.14.0
  - @fastkit/tiny-logger@0.14.0
  - @fastkit/node-util@0.14.0
  - @fastkit/helpers@0.14.0

## 0.13.16

### Patch Changes

- Refactored internal implementation due to a review of ESLint rules, with no changes to the specifications.

- Updated dependencies []:
  - @fastkit/color-scheme-gen@0.13.15
  - @fastkit/media-match-gen@0.13.15
  - @fastkit/icon-font-gen@0.13.16
  - @fastkit/sprite-images@0.13.8
  - @fastkit/hashed-sync@0.13.8
  - @fastkit/node-util@0.13.9
  - @fastkit/helpers@0.13.8
  - @fastkit/tiny-logger@0.13.8

## 0.13.15

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.13.7
  - @fastkit/icon-font-gen@0.13.15
  - @fastkit/tiny-logger@0.13.7
  - @fastkit/color-scheme-gen@0.13.14
  - @fastkit/hashed-sync@0.13.7
  - @fastkit/media-match-gen@0.13.14
  - @fastkit/node-util@0.13.8
  - @fastkit/sprite-images@0.13.7

## 0.13.14

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.13.6
  - @fastkit/icon-font-gen@0.13.14
  - @fastkit/tiny-logger@0.13.6
  - @fastkit/color-scheme-gen@0.13.13
  - @fastkit/hashed-sync@0.13.6
  - @fastkit/media-match-gen@0.13.13
  - @fastkit/node-util@0.13.7
  - @fastkit/sprite-images@0.13.6

## 0.13.13

### Patch Changes

- Updated dependencies []:
  - @fastkit/icon-font-gen@0.13.13

## 0.13.12

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.13.5
  - @fastkit/icon-font-gen@0.13.12
  - @fastkit/tiny-logger@0.13.5
  - @fastkit/color-scheme-gen@0.13.12
  - @fastkit/hashed-sync@0.13.5
  - @fastkit/media-match-gen@0.13.12
  - @fastkit/node-util@0.13.6
  - @fastkit/sprite-images@0.13.5

## 0.13.11

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.13.4
  - @fastkit/icon-font-gen@0.13.11
  - @fastkit/tiny-logger@0.13.4
  - @fastkit/color-scheme-gen@0.13.11
  - @fastkit/hashed-sync@0.13.4
  - @fastkit/media-match-gen@0.13.11
  - @fastkit/node-util@0.13.5
  - @fastkit/sprite-images@0.13.4

## 0.13.10

### Patch Changes

- [#122](https://github.com/dadajam4/fastkit/pull/122) [`d0c96fa`](https://github.com/dadajam4/fastkit/commit/d0c96faf96b6c91bcb8bc0b1ca9d22fc8ede303e) Thanks [@dadajam4](https://github.com/dadajam4)! - Update major and non-major packages

- Updated dependencies [[`d0c96fa`](https://github.com/dadajam4/fastkit/commit/d0c96faf96b6c91bcb8bc0b1ca9d22fc8ede303e)]:
  - @fastkit/color-scheme-gen@0.13.10
  - @fastkit/node-util@0.13.4
  - @fastkit/helpers@0.13.3
  - @fastkit/hashed-sync@0.13.3
  - @fastkit/icon-font-gen@0.13.10
  - @fastkit/media-match-gen@0.13.10
  - @fastkit/sprite-images@0.13.3
  - @fastkit/tiny-logger@0.13.3

## 0.13.9

### Patch Changes

- Updated dependencies [[`5b881b9`](https://github.com/dadajam4/fastkit/commit/5b881b94ce1852c12cc3c8f6954564d5235cba4d)]:
  - @fastkit/tiny-logger@0.13.2
  - @fastkit/node-util@0.13.3
  - @fastkit/helpers@0.13.2
  - @fastkit/color-scheme-gen@0.13.9
  - @fastkit/hashed-sync@0.13.2
  - @fastkit/icon-font-gen@0.13.9
  - @fastkit/media-match-gen@0.13.9
  - @fastkit/sprite-images@0.13.2

## 0.13.8

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme-gen@0.13.8
  - @fastkit/icon-font-gen@0.13.8
  - @fastkit/media-match-gen@0.13.8

## 0.13.7

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme-gen@0.13.7
  - @fastkit/icon-font-gen@0.13.7
  - @fastkit/media-match-gen@0.13.7

## 0.13.6

### Patch Changes

- Updated dependencies [[`40ee82f`](https://github.com/dadajam4/fastkit/commit/40ee82f4501b88e44ad9b67918df2237298493a0)]:
  - @fastkit/color-scheme-gen@0.13.6
  - @fastkit/node-util@0.13.2
  - @fastkit/icon-font-gen@0.13.6
  - @fastkit/media-match-gen@0.13.6

## 0.13.5

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme-gen@0.13.5
  - @fastkit/icon-font-gen@0.13.5
  - @fastkit/media-match-gen@0.13.5

## 0.13.4

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme-gen@0.13.4
  - @fastkit/icon-font-gen@0.13.4
  - @fastkit/media-match-gen@0.13.4

## 0.13.3

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme-gen@0.13.3
  - @fastkit/icon-font-gen@0.13.3
  - @fastkit/media-match-gen@0.13.3

## 0.13.2

### Patch Changes

- Updated dependencies [[`3ed3703a`](https://github.com/dadajam4/fastkit/commit/3ed3703aa9092bf47caed6ec192ef4d5a7621d34)]:
  - @fastkit/helpers@0.13.1
  - @fastkit/icon-font-gen@0.13.2
  - @fastkit/tiny-logger@0.13.1
  - @fastkit/color-scheme-gen@0.13.2
  - @fastkit/hashed-sync@0.13.1
  - @fastkit/media-match-gen@0.13.2
  - @fastkit/node-util@0.13.1
  - @fastkit/sprite-images@0.13.1

## 0.13.1

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme-gen@0.13.1
  - @fastkit/icon-font-gen@0.13.1
  - @fastkit/media-match-gen@0.13.1

## 0.13.0

### Minor Changes

- First Release in Repository Migration.
