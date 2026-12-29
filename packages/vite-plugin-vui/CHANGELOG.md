# @fastkit/vite-plugin-vui

## 3.8.2

### Patch Changes

- [#332](https://github.com/dadajam4/fastkit/pull/332) [`3763a46`](https://github.com/dadajam4/fastkit/commit/3763a468353c943f2ae2360b3b8baf9cd6ca6b15) Thanks [@dadajam4](https://github.com/dadajam4)! - Publish from GitHub Actions through npm trusted publishing

  **No functional change.** Releases are now authenticated by the GitHub Actions
  workflow that builds them instead of a long-lived npm token. Every package is
  released once so that npm can validate its new configuration.

- Updated dependencies [[`3763a46`](https://github.com/dadajam4/fastkit/commit/3763a468353c943f2ae2360b3b8baf9cd6ca6b15)]:
  - @fastkit/tiny-logger@1.1.1
  - @fastkit/vite-kit@1.4.4

## 3.8.1

### Patch Changes

- Updated dependencies [[`023bebd`](https://github.com/dadajam4/fastkit/commit/023bebd6352f4bb18e6944dc72d2fd52e233e411)]:
  - @fastkit/tiny-logger@1.0.0
  - @fastkit/vite-kit@1.4.3

## 3.8.0

### Minor Changes

- [#225](https://github.com/dadajam4/fastkit/pull/225) [`19c1644`](https://github.com/dadajam4/fastkit/commit/19c1644000abef24cea6218c5525fc1bd22bd125) Thanks [@dadajam4](https://github.com/dadajam4)! - Stop requiring `@fastkit/vue-page`

  **One behaviour change to check.** The generated installer no longer defaults
  `RouterLink` to `@fastkit/vue-page`'s `VPageLink`. If your application sets
  `routerOptions.RouterLink` but does _not_ forward it to `installVui`, its
  `@fastkit/vui` links now fall back to vue-router's plain `RouterLink`. Pass both
  primitives to keep them following your page layer:

  ```ts
  installVui(ctx, {
    RouterLink: ctx.RouterLink,
    useLink: ctx.useLink,
  });
  ```

  That is the complete form, and the one this repo's own docs app already used --
  the old default only ever filled `RouterLink`, never `useLink`, so an
  application relying on it got a locale-aware link component whose `href` and
  `isActive` were still resolved through vue-router's plain `useLink`. A
  mismatched pair. Applications that pass both, or that pass neither, are
  unaffected.

  **Why the default went.** Because the generated tree is written into the
  consumer's project and imports `@fastkit/vue-page` by name, that one default
  made the package a required peer of every project using this plugin. It was also
  the second resolver behind [#224](https://github.com/dadajam4/fastkit/issues/224): `@fastkit/vot` already held
  `@fastkit/vue-page` under `dependencies`, so the application resolved a copy of
  its own. The package carries Vue injection identity -- a module-local `Symbol`
  key, and a static queue behind `createScrollBehavior` -- so when the two ranges
  disagreed, the halves could not see each other and scroll restoration stopped
  resolving, with nothing reported at build time.

  The default bought almost nobody anything in exchange. `VPageLink` is a
  three-line adapter that renders `VuePageControl.RouterLink`, and
  `VuePageControl` defaults to vue-router's `RouterLink` -- which is what
  `@fastkit/vui` falls back to anyway.

  `@fastkit/vue-page` is now gone from `peerDependencies`, from the generated
  tree's resolvability check, and from the README's install line. This plugin
  knows nothing about the routing layer, matching `@fastkit/vui` itself, which
  never depended on `@fastkit/vue-page` at all. `@fastkit/vot` is the only package
  that resolves it, so it cannot be duplicated.

  **Optional cleanup.** You may now drop `@fastkit/vue-page` from your
  `package.json` and reach the page API through `@fastkit/vot`, which re-exports
  all of it:

  ```ts
  import { VPage, useVuePageControl, createPrefetch } from '@fastkit/vot';
  ```

  Module augmentation has to move with it, and this is the part that fails
  quietly -- `declare module '@fastkit/vue-page'` in a project that can no longer
  resolve that specifier becomes a fresh ambient declaration instead of an
  augmentation, with no diagnostic:

  ```ts
  declare module '@fastkit/vot' {
    interface VuePageControl {
      $myService: MyService;
    }
  }
  ```

## 3.7.1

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
  - @fastkit/vite-kit@1.4.2

## 3.7.0

### Minor Changes

- [#202](https://github.com/dadajam4/fastkit/pull/202) [`71bba8f`](https://github.com/dadajam4/fastkit/commit/71bba8fdfb1dbaeb0f337814c0f067402f294cb5) Thanks [@dadajam4](https://github.com/dadajam4)! - Stop generating an icon font by default — use the one `@fastkit/vui` now ships.

  The default was `iconFont: [{ src: '@mdi' }]`, and `@fastkit/icon-font-gen` treats `"@mdi"` as a sentinel meaning "find or install `@mdi/svg`, then build a font from its 7,447 SVGs". So a project that never customised icons still paid ~31MB of build-time input and 1.7MB of generated output on every clean build — and `findOrInstallMDI()` ran `pnpm add @mdi/svg` mid-build to get there, which fails outright in a `--prod` container image where the devDependency was pruned.

  With no `iconFont`, nothing is generated now. `installer.ts` imports the font `@fastkit/vui` ships instead:

  ```ts
  import '@fastkit/vui/icon-font/index.css';
  import '@fastkit/vui/icon-font/index.mjs';
  ```

  and `.vui/vui.d.ts` no longer references a generated `icon-font/`. The icon _names_ are unchanged — same source set, same `icon-mdi-*` class names — so no project source has to change.

  `iconFont` is now the slot for adding **your own** icons to the kit. `iconFont: [{ src: './assets/icons' }]` builds those entries exactly as before, but they are generated _in addition to_ the shipped font rather than instead of it — this kit's own defaults (`menuDown: 'mdi-menu-down'`, `clear: 'mdi-close'`, twenty-odd more) are named in that font, so replacing it would have meant redefining every one of them before anything rendered. `IconName` becomes the union of both, which is exactly what is loaded at runtime.

  `{ src: '@mdi' }` no longer exists: `@fastkit/icon-font-gen` has dropped that sentinel, so `@fastkit/vui` is the only package that knows `@mdi/svg` exists. `iconFontDefaults` sets metrics for the entries generated here; the shipped font is built once, by `@fastkit/vui`, with fixed metrics, so with no `iconFont` entries there is nothing for it to apply to.

  The default `icons` are now type-checked against the shipped names, rather than cast past `IconName`'s placeholder one field at a time (`'mdi-menu-down' as any`, ×23) and then cast again wholesale. A typo in one of them is a build error here with a `Did you mean …?` suggestion, instead of an icon that silently renders as a blank glyph in every project on the default configuration.

  **Migration.** Rebuild. `@fastkit/icon-font-gen` is only needed if you pass `iconFont` (it has always been an optional peer), and `@mdi/svg` is needed by nobody.

  The optional `@fastkit/icon-font-gen` peer is now declared as `^1.0.0` (it was `^0.16.x`), so if you generate icon fonts, upgrade it alongside this package. Nothing else about that dependency changed for you: it is still optional, and still only needed when you pass `iconFont`.

  Two configurations do change behaviour:

  - `iconFont: [{ src: '@mdi' }]` — remove the entry. The font it built is the one now shipped.
  - `iconFontDefaults` with no `iconFont` — this used to tune the MDI font's metrics; it now has nothing to apply to. If those metrics mattered, generate the font yourself with an explicit `iconFont` entry.

### Patch Changes

- Updated dependencies []:
  - @fastkit/vite-kit@1.4.1

## 3.6.0

### Minor Changes

- [#199](https://github.com/dadajam4/fastkit/pull/199) [`a879812`](https://github.com/dadajam4/fastkit/commit/a8798127ed358898d3e7315d54fff9f6d61e5838) Thanks [@dadajam4](https://github.com/dadajam4)! - Discard a generated tree that a different toolchain produced, instead of leaving it to the project.

  Only `@fastkit/icon-font-gen` skips work when nothing changed, and since [#191](https://github.com/dadajam4/fastkit/issues/191) it decides that from its own version and options. Nothing else was accounted for:

  - a change in `@fastkit/vite-plugin-vui` or `@fastkit/vite-kit` did not reach that decision at all;
  - output that is no longer generated was never removed. The watch-mode runner only adds, so dropping an icon-font entry or renaming one left `icon-font/<old-name>/` in place indefinitely.

  Projects worked around both by deleting `.vui/` by hand whenever a `@fastkit/*` version moved — a workaround that has to know which directories are generated, and to notice the upgrade in the first place.

  `.vui/.manifest.json` now records what produced the tree: the versions of this package, `@fastkit/vite-kit` and the three generators, the module the generated code is written against, and the icon-font entry names. When any of it no longer matches, the directory is emptied before anything is generated into it.

  It is written only once every generator has booted, so a run that failed leaves the directory it emptied without a manifest and the next one starts clean again. In the steady state nothing changes: the manifest matches, the directory is left alone, and `@fastkit/icon-font-gen` still skips the expensive work.

  The one visible cost is that the first build after any `@fastkit/*` upgrade regenerates the icon font. That is the same work the manual workaround did, now without having to remember it.

- [#196](https://github.com/dadajam4/fastkit/pull/196) [`2fcdd66`](https://github.com/dadajam4/fastkit/commit/2fcdd6634e2583235f710074adf1c0cb648a9099) Thanks [@dadajam4](https://github.com/dadajam4)! - Generate code that names only packages the project already declares.

  `viteVuiPlugin` writes code into the **consumer's** project — `.vui/installer.ts`, `.vui/setup.scss`, and through `@fastkit/vite-kit` the generated `icon-font/`, `color-scheme/` and `media-match/` modules. Those files import by bare specifier, so every package they name has to resolve from the consumer's project. `dependencies` is the wrong section for such a package: it installs beside _this_ one, where the consumer's `.vui/` cannot see it. And a peer declaration cannot place it either — pnpm puts into a project's `node_modules` only what the project itself declares, and an auto-installed peer lands in the virtual store.

  So the generated tree's imports are, unavoidably, requirements of the consuming project. The fix is to have it name fewer of them. Each generator now takes the runtime module as an option, and this plugin passes `@fastkit/vui`, which re-exports all three leaf packages:

  | package                 | before         | after            |
  | ----------------------- | -------------- | ---------------- |
  | `@fastkit/icon-font`    | undeclared     | not named at all |
  | `@fastkit/color-scheme` | undeclared     | not named at all |
  | `@fastkit/media-match`  | undeclared     | not named at all |
  | `@fastkit/vue-page`     | `dependencies` | required peer    |
  | `@fastkit/vui`          | `dependencies` | required peer    |

  `@fastkit/vue-page` was never imported by this package at all — the specifier existed only inside the generated template.

  **Migration.** Your project now needs `@fastkit/vui`, `@fastkit/vue-page`, `vue` and `vue-router`, and nothing else on this account:

  ```sh
  pnpm remove @fastkit/icon-font @fastkit/color-scheme @fastkit/media-match
  ```

  Regenerate afterwards (delete `.vui/`, or just run the build). Authoring a custom color scheme or breakpoint set still uses `@fastkit/color-scheme-gen` / `@fastkit/media-match-gen` as `devDependencies`; `@fastkit/color-scheme-gen` now re-exports the full authoring API, so that path needs no other package either.

- [#196](https://github.com/dadajam4/fastkit/pull/196) [`2fcdd66`](https://github.com/dadajam4/fastkit/commit/2fcdd6634e2583235f710074adf1c0cb648a9099) Thanks [@dadajam4](https://github.com/dadajam4)! - Fail with the list when the generated tree's imports cannot be resolved from the project.

  `viteVuiPlugin()` now checks, before generating anything, that each package the generated code imports by name — `@fastkit/vui`, `@fastkit/vue-page`, `vue`, `vue-router` — resolves from the directory it generates into, and throws naming the missing ones:

  ```
  [vite-plugin-vui] Cannot resolve `@fastkit/vue-page` from /path/to/app/.vui.

  The code this plugin generates there imports them by name, so they have to be
  resolvable from your project — a transitive install is not enough, and neither is
  an auto-installed peer dependency. Add them to your project:

    pnpm add @fastkit/vue-page
  ```

  Declaring them as peer dependencies documents the requirement, but nothing enforces it: pnpm places only what a project declares into its `node_modules`, and with `auto-install-peers` on (the default) the install is silent. Until now the consequence surfaced far from the cause — the generator and `vite build` both succeed, the `declare module` augmentations in the generated tree resolve nothing, every icon name falls back to its placeholder union, and `tsc` reports hundreds of `TS2322` pointing at the app's own code.

  The list is short because the generated tree now names `@fastkit/vui` rather than the three leaf packages behind it.

  A project that already declares them sees no change.

### Patch Changes

- [#196](https://github.com/dadajam4/fastkit/pull/196) [`2fcdd66`](https://github.com/dadajam4/fastkit/commit/2fcdd6634e2583235f710074adf1c0cb648a9099) Thanks [@dadajam4](https://github.com/dadajam4)! - Resolve the default color-scheme and media-match sources through `@fastkit/vui`'s exports.

  `getBuiltinsDir()` assembled the path by hand:

  ```ts
  path.join(pkgDir, 'node_modules/@fastkit/vui/dist/builtins');
  ```

  That directory only exists when vui happens to be installed _inside_ this package's own directory, which no package manager guarantees. pnpm puts a package's dependencies beside it in the virtual store and leaves no `node_modules` in the package directory at all; npm hoists them to the root. So for anyone who installed this plugin the assembled path was simply absent, and the default `colorScheme` / `mediaMatch` options pointed at nothing — the defaults were usable only from inside this repository, where the workspace link makes the path real.

  The directory is now derived from `require.resolve('@fastkit/vui/builtins/color-scheme.ts')`, which goes through vui's own `exports` map and therefore works under any layout. Passing `colorScheme` / `mediaMatch` explicitly, as a project had to do to work around this, keeps behaving exactly as before.

- [#196](https://github.com/dadajam4/fastkit/pull/196) [`2fcdd66`](https://github.com/dadajam4/fastkit/commit/2fcdd6634e2583235f710074adf1c0cb648a9099) Thanks [@dadajam4](https://github.com/dadajam4)! - Generate the declaration entry as `vui.d.ts` again, not `vui.d.mts`.

  The plugin writes one file whose only content is `/// <reference path>` lines pointing at the generated color-scheme, icon-font and media-match declarations. It exists to be named in a project's `compilerOptions.types`:

  ```json
  "types": ["./.vui/vui"]
  ```

  That lookup only considers `.d.ts`. The file was renamed to `vui.d.mts` in 0fb7b9f9 (the tsdown migration, [#161](https://github.com/dadajam4/fastkit/issues/161)), along with the package's own sources, so since then a freshly generated tree has had nothing for that entry to resolve and `tsc` fails with:

  ```
  error TS2688: Cannot find type definition file for './.vui/vui'.
  ```

  It went unnoticed because the file left behind by an earlier version keeps satisfying the lookup — including in this repository, where deleting `.vui` and regenerating it is what surfaced this. Any project that generated its tree after upgrading past that release, or cleaned the directory, would have hit it: without the entry the `declare module` augmentations are never loaded, so this is also the difference between typed icon names and the placeholder union.

  `vui.d.mts` is no longer written. Nothing could have referenced it through `types`; a project that pointed at it some other way should use `./.vui/vui`.

- [#199](https://github.com/dadajam4/fastkit/pull/199) [`a879812`](https://github.com/dadajam4/fastkit/commit/a8798127ed358898d3e7315d54fff9f6d61e5838) Thanks [@dadajam4](https://github.com/dadajam4)! - Generate `.vui/installer.ts` with relative imports instead of absolute paths.

  Two of its three generated imports carried the absolute path of the machine that ran the build:

  ```ts
  import { colorScheme } from '/Users/someone/work/app/.vui/color-scheme/color-scheme.info';
  import '/Users/someone/work/app/.vui/media-match/media-match';
  import './icon-font';
  ```

  All three files are written into the same directory as `installer.ts`, so all three can be relative — the third already was. Committing `.vui/` therefore produced a file that resolved nowhere on any other checkout, the emitted output differed between a developer's machine and CI, and on Windows the specifier came out with backslashes.

  `ViteVuiPluginResult.settings` still reports absolute paths: those are for programmatic use, not for embedding in generated code.

- Updated dependencies [[`a879812`](https://github.com/dadajam4/fastkit/commit/a8798127ed358898d3e7315d54fff9f6d61e5838)]:
  - @fastkit/vite-kit@1.4.0
  - @fastkit/tiny-logger@0.16.3

## 3.5.1

### Patch Changes

- [#175](https://github.com/dadajam4/fastkit/pull/175) [`05d8bb4`](https://github.com/dadajam4/fastkit/commit/05d8bb4385811b677e323d2137a6d0e8a65186c5) Thanks [@dadajam4](https://github.com/dadajam4)! - Rebuild with the updated toolchain. No functional changes.

  `tsdown` moved from 0.22.3 to 0.22.14 (and with it rolldown from 1.1.3 to 1.2.0), which changes the emitted output even for packages whose sources are untouched — rolldown hoists some expressions into local bindings, and declaration printing differs in where it wraps lines. Comparing every `dist` file against `main`, built twice per side to filter out the known non-reproducible declaration output, 56 packages differ across 59 `.d.mts`, 26 `.map`, 18 `.mjs` and 1 `.css` file, all of them incidental.

  A few packages here also carry a refreshed dependency range — `fs-extra` 11.4.0, `typescript-eslint` 8.65.0, `eslint-plugin-vue` 10.10.0, `@vanilla-extract/rollup-plugin` 1.5.4. Each stays within the major the previous range already allowed, so resolution does not change for anyone; the declarations are just brought back in line.

  These are published together so the incidental output differences are versioned explicitly, rather than riding along unannounced in whatever release happens to touch these packages next.

- Updated dependencies [[`05d8bb4`](https://github.com/dadajam4/fastkit/commit/05d8bb4385811b677e323d2137a6d0e8a65186c5), [`05d8bb4`](https://github.com/dadajam4/fastkit/commit/05d8bb4385811b677e323d2137a6d0e8a65186c5)]:
  - @fastkit/vui@1.5.1
  - @fastkit/tiny-logger@0.16.2
  - @fastkit/vue-page@0.18.3

## 3.5.0

### Minor Changes

- [#167](https://github.com/dadajam4/fastkit/pull/167) [`edd4249`](https://github.com/dadajam4/fastkit/commit/edd4249e45ebdf39e6f3563a60c1b1c08aef8ea7) Thanks [@dadajam4](https://github.com/dadajam4)! - Declare the dependencies the plugin actually uses so it resolves without `shamefully-hoist`: `@fastkit/vue-page` as a dependency, and `vue` / `vue-router` as peer dependencies. The generated built-in stylesheet now imports the aggregated `@fastkit/vui/builtins.css` instead of reaching into VUI's individual sub-packages (equivalent CSS output).

### Patch Changes

- Updated dependencies [[`edd4249`](https://github.com/dadajam4/fastkit/commit/edd4249e45ebdf39e6f3563a60c1b1c08aef8ea7)]:
  - @fastkit/vui@1.5.0

## 3.4.1

### Patch Changes

- [`d63b1af`](https://github.com/dadajam4/fastkit/commit/d63b1af8bf1bb131590ff540af82428cc60aeb7e) Thanks [@dadajam4](https://github.com/dadajam4)! - Strip the dangling `//# sourceMappingURL=*.d.mts.map` comment from emitted declaration files.

  tsdown (rolldown) appends this comment to every `.d.(m)ts` it emits but does not emit the referenced declaration map, so consumers' editors/build tools fail to resolve it. plugboy now removes the comment during build — but only when the referenced map is genuinely absent, so it becomes a no-op automatically if a future tsdown starts emitting real declaration maps.

  Every package in this monorepo is built by plugboy, so this patch re-publishes them all with declaration files that no longer point at a missing map.

- [`cd79340`](https://github.com/dadajam4/fastkit/commit/cd793404582f7fca56798b8dc0e46eafa39bc91b) Thanks [@dadajam4](https://github.com/dadajam4)! - Move the Vite integration plugin to a dedicated `./vite` subpath export, and make the underlying Vite plugin an optional peer dependency.

  The `ViteVanillaExtractPlugin` / `ViteVuePlugin` / `ViteVueJSXPlugin` helpers are no longer exported from the package root — import them from `@fastkit/plugboy-<name>-plugin/vite` instead. Because of this split, the main entry no longer loads the underlying Vite plugin (`@vanilla-extract/vite-plugin`, `@vitejs/plugin-vue`, `@vitejs/plugin-vue-jsx`), so build-only consumers no longer pull it in. These Vite plugins moved from `dependencies` to optional `peerDependencies`; install the corresponding one yourself when using the `/vite` integration.

  `@fastkit/plugboy-vue-plugin`'s Vite helper was also renamed from `ViteVueJSXPlugin` to `ViteVuePlugin` (it wraps `@vitejs/plugin-vue`, not the JSX plugin).

  In addition, the supported `vite` peer dependency range is unified to `^6.0.0 || ^7.0.0 || ^8.0.0` across all Vite-related packages — dropping the untested `^5.0.0`, adding `^8.0.0`, and aligning `@fastkit/vue-tiny-meta` which previously omitted `^8.0.0`.

- Updated dependencies [[`d63b1af`](https://github.com/dadajam4/fastkit/commit/d63b1af8bf1bb131590ff540af82428cc60aeb7e), [`cd79340`](https://github.com/dadajam4/fastkit/commit/cd793404582f7fca56798b8dc0e46eafa39bc91b)]:
  - @fastkit/tiny-logger@0.16.1
  - @fastkit/vite-kit@1.3.1
  - @fastkit/vui@1.4.1

## 3.4.0

### Minor Changes

- [`b824e71`](https://github.com/dadajam4/fastkit/commit/b824e7136b57649d7958e257c21e8704267380e6) Thanks [@dadajam4](https://github.com/dadajam4)! - Release due to package bundler change. No functional changes included.

- Release accompanying the plugboy bundler migration (tsup → tsdown).

  No API changes are intended for this package. The minor bump exists because the package is rebuilt with the new bundler (tsdown / rolldown), and is published together so any incidental output differences are versioned explicitly.

### Patch Changes

- [`25602cb`](https://github.com/dadajam4/fastkit/commit/25602cbe1493cbeb10456b8b0e7680983d9e2ed7) Thanks [@dadajam4](https://github.com/dadajam4)! - Update dependencies and apply the associated fixes.

- Updated dependencies [[`b824e71`](https://github.com/dadajam4/fastkit/commit/b824e7136b57649d7958e257c21e8704267380e6), [`25602cb`](https://github.com/dadajam4/fastkit/commit/25602cbe1493cbeb10456b8b0e7680983d9e2ed7)]:
  - @fastkit/tiny-logger@0.16.0
  - @fastkit/vite-kit@1.3.0
  - @fastkit/vui@1.4.0

## 3.4.0-next.1

### Patch Changes

- Update dependencies and apply the associated fixes.

- Updated dependencies []:
  - @fastkit/tiny-logger@0.16.0-next.1
  - @fastkit/vite-kit@1.3.0-next.1
  - @fastkit/vui@1.4.0-next.1

## 3.4.0-next.0

### Minor Changes

- Release due to package bundler change. No functional changes included.

### Patch Changes

- Updated dependencies []:
  - @fastkit/icon-font-gen@0.16.0-next.0
  - @fastkit/tiny-logger@0.16.0-next.0
  - @fastkit/vite-kit@1.3.0-next.0
  - @fastkit/vui@1.4.0-next.0

## 3.3.0

### Minor Changes

- Added the `VFileInput` component to handle [File](https://developer.mozilla.org/docs/Web/API/File) inputs.

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@1.3.0

## 3.2.0

### Minor Changes

- Updated major dependencies.

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@1.2.0
  - @fastkit/vite-kit@1.2.0

## 3.1.0

### Minor Changes

- Updated major dependencies.

### Patch Changes

- Updated dependencies []:
  - @fastkit/icon-font-gen@0.15.0
  - @fastkit/vite-kit@1.1.0
  - @fastkit/vui@1.1.0
  - @fastkit/tiny-logger@0.15.0

## 3.0.0

### Major Changes

- [#153](https://github.com/dadajam4/fastkit/pull/153) [`2a9ac68`](https://github.com/dadajam4/fastkit/commit/2a9ac68653d4335d761d958a4061098218faaa0e) Thanks [@nkenji09](https://github.com/nkenji09)! - Now supports Vite 7 series

### Patch Changes

- Updated dependencies [[`2a9ac68`](https://github.com/dadajam4/fastkit/commit/2a9ac68653d4335d761d958a4061098218faaa0e)]:
  - @fastkit/vite-kit@1.0.0
  - @fastkit/vui@1.0.0

## 3.0.0-next.0

### Major Changes

- [#153](https://github.com/dadajam4/fastkit/pull/153) [`c650b4a`](https://github.com/dadajam4/fastkit/commit/c650b4a3813c891b5e21c6dd68cac981ac01d465) Thanks [@nkenji09](https://github.com/nkenji09)! - Now supports Vite 7 series

### Patch Changes

- Updated dependencies [[`c650b4a`](https://github.com/dadajam4/fastkit/commit/c650b4a3813c891b5e21c6dd68cac981ac01d465)]:
  - @fastkit/vite-kit@1.0.0-next.0
  - @fastkit/vui@1.0.0-next.0

## 2.2.6

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.20.6

## 2.2.5

### Patch Changes

- Added `VDisabledReason` component.

  This component allows you to display the reason why an interactive element (regardless of whether it is a built-in VUI component) is disabled when hovered or focused.

- Updated dependencies []:
  - @fastkit/vui@0.20.5

## 2.2.4

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.20.4

## 2.2.3

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.20.3

## 2.2.2

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.20.2

## 2.2.1

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.20.1

## 2.2.0

### Minor Changes

- Updated dependencies []:
  - @fastkit/vui@0.20.0

## 2.1.4

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.56

## 2.1.3

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.55

## 2.1.2

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.54

## 2.1.1

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.53

## 2.1.0

### Minor Changes

- [#148](https://github.com/dadajam4/fastkit/pull/148) [`8b66410`](https://github.com/dadajam4/fastkit/commit/8b66410e3423016c76956f772b86426dec99a0e7) Thanks [@nkenji09](https://github.com/nkenji09)! - 依存パッケージのアップデートを行いました

### Patch Changes

- Updated dependencies [[`8b66410`](https://github.com/dadajam4/fastkit/commit/8b66410e3423016c76956f772b86426dec99a0e7)]:
  - @fastkit/vite-kit@0.15.0
  - @fastkit/vui@0.19.52

## 2.0.51

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.51

## 2.0.50

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.50

## 2.0.49

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.49

## 2.0.48

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.48

## 2.0.47

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.47

## 2.0.46

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.46

## 2.0.45

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.45

## 2.0.44

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.44

## 2.0.43

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.43

## 2.0.42

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.42

## 2.0.41

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.41

## 2.0.40

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.40

## 2.0.39

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.39

## 2.0.38

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.38

## 2.0.37

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.37

## 2.0.36

### Patch Changes

- Dependency updates only.

- Updated dependencies []:
  - @fastkit/vui@0.19.36
  - @fastkit/vite-kit@0.14.13
  - @fastkit/icon-font-gen@0.14.13
  - @fastkit/tiny-logger@0.14.5

## 2.0.35

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.35
  - @fastkit/icon-font-gen@0.14.12
  - @fastkit/vite-kit@0.14.12

## 2.0.34

### Patch Changes

- Updated dependencies.

- Updated dependencies []:
  - @fastkit/vite-kit@0.14.11
  - @fastkit/vui@0.19.34
  - @fastkit/icon-font-gen@0.14.11

## 2.0.33

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.33

## 2.0.32

### Patch Changes

- Updated dependencies only.

- Updated dependencies []:
  - @fastkit/vui@0.19.32
  - @fastkit/vite-kit@0.14.10
  - @fastkit/icon-font-gen@0.14.10

## 2.0.31

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.31

## 2.0.30

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.30

## 2.0.29

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.29

## 2.0.28

### Patch Changes

- Updated dependencies []:
  - @fastkit/icon-font-gen@0.14.9
  - @fastkit/tiny-logger@0.14.4
  - @fastkit/vite-kit@0.14.9
  - @fastkit/vui@0.19.28

## 2.0.27

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.27

## 2.0.26

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.26

## 2.0.25

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.25

## 2.0.24

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.24

## 2.0.23

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.23

## 2.0.22

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.22

## 2.0.21

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.21

## 2.0.20

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.20

## 2.0.19

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.19

## 2.0.18

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.18

## 2.0.17

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.17

## 2.0.16

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.16

## 2.0.15

### Patch Changes

- Updated dependencies []:
  - @fastkit/icon-font-gen@0.14.8
  - @fastkit/tiny-logger@0.14.3
  - @fastkit/vite-kit@0.14.8
  - @fastkit/vui@0.19.15

## 2.0.14

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.14

## 2.0.13

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.13

## 2.0.12

### Patch Changes

- Updated dependencies []:
  - @fastkit/icon-font-gen@0.14.7
  - @fastkit/tiny-logger@0.14.2
  - @fastkit/vite-kit@0.14.7
  - @fastkit/vui@0.19.12

## 2.0.11

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.11

## 2.0.10

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.10

## 2.0.9

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.9
  - @fastkit/icon-font-gen@0.14.6
  - @fastkit/vite-kit@0.14.6

## 2.0.8

### Patch Changes

- Updated major dependencies.

- Updated dependencies []:
  - @fastkit/icon-font-gen@0.14.5
  - @fastkit/vite-kit@0.14.5
  - @fastkit/vui@0.19.8

## 2.0.7

### Patch Changes

- Updated dependencies []:
  - @fastkit/icon-font-gen@0.14.4
  - @fastkit/vite-kit@0.14.4
  - @fastkit/vui@0.19.7

## 2.0.6

### Patch Changes

- Updated dependencies []:
  - @fastkit/icon-font-gen@0.14.3
  - @fastkit/vite-kit@0.14.3
  - @fastkit/vui@0.19.6

## 2.0.5

### Patch Changes

- Updated dependencies []:
  - @fastkit/icon-font-gen@0.14.2
  - @fastkit/vite-kit@0.14.2
  - @fastkit/vui@0.19.5

## 2.0.4

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.4

## 2.0.3

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.3

## 2.0.2

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.2

## 2.0.1

### Patch Changes

- Reverted the removal of the `main` field that was introduced in the previous release and restored support for the old `moduleResolution`.

- Updated dependencies []:
  - @fastkit/icon-font-gen@0.14.1
  - @fastkit/tiny-logger@0.14.1
  - @fastkit/vite-kit@0.14.1
  - @fastkit/vui@0.19.1

## 2.0.0

### Minor Changes

- This release includes no functional changes, but it contains the following important updates:
  - Now adheres to ES Modules and the latest TypeScript standards, and the output for the `main` field and `typesVersions` is no longer generated.

### Patch Changes

- Updated dependencies []:
  - @fastkit/icon-font-gen@0.14.0
  - @fastkit/tiny-logger@0.14.0
  - @fastkit/vite-kit@0.14.0
  - @fastkit/vui@0.19.0

## 1.1.125

### Patch Changes

- Separated the style setup from the installer and improved the determination of layer priorities in the correct order.

- Updated dependencies []:
  - @fastkit/vui@0.18.34

## 1.1.124

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.33

## 1.1.123

### Patch Changes

- Refactored internal implementation due to a review of ESLint rules, with no changes to the specifications.

- Updated dependencies []:
  - @fastkit/icon-font-gen@0.13.16
  - @fastkit/vite-kit@0.13.16
  - @fastkit/vui@0.18.32
  - @fastkit/tiny-logger@0.13.8

## 1.1.122

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.31

## 1.1.121

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.30

## 1.1.120

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.29

## 1.1.119

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.28

## 1.1.118

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.27

## 1.1.117

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.26

## 1.1.116

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.25

## 1.1.115

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.24

## 1.1.114

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.23

## 1.1.113

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.22

## 1.1.112

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.21

## 1.1.111

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.20

## 1.1.110

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.19

## 1.1.109

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.18

## 1.1.108

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.17

## 1.1.107

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.16

## 1.1.106

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.15

## 1.1.105

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.14

## 1.1.104

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.13

## 1.1.103

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.12

## 1.1.102

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.11

## 1.1.101

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.10

## 1.1.100

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.9

## 1.1.99

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.8

## 1.1.98

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.7

## 1.1.97

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.6

## 1.1.96

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.5

## 1.1.95

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.4

## 1.1.94

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.3

## 1.1.93

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.2

## 1.1.92

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.1

## 1.1.91

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.0

## 1.1.90

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.17.0

## 1.1.89

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.85

## 1.1.88

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.84

## 1.1.87

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.83

## 1.1.86

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.82

## 1.1.85

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.81
  - @fastkit/icon-font-gen@0.13.15
  - @fastkit/tiny-logger@0.13.7
  - @fastkit/vite-kit@0.13.15

## 1.1.84

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.80

## 1.1.83

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.79
  - @fastkit/icon-font-gen@0.13.14
  - @fastkit/tiny-logger@0.13.6
  - @fastkit/vite-kit@0.13.14

## 1.1.82

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.78

## 1.1.81

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.77

## 1.1.80

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.76

## 1.1.79

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.75

## 1.1.78

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.74

## 1.1.77

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.73

## 1.1.76

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.72

## 1.1.75

### Patch Changes

- Updated dependencies []:
  - @fastkit/icon-font-gen@0.13.13
  - @fastkit/vite-kit@0.13.13

## 1.1.74

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.71

## 1.1.73

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.70

## 1.1.72

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.69

## 1.1.71

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.68

## 1.1.70

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.67

## 1.1.69

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.66

## 1.1.68

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.65

## 1.1.67

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.64

## 1.1.66

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.63

## 1.1.65

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.62

## 1.1.64

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.61

## 1.1.63

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.60

## 1.1.62

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.59

## 1.1.61

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.58

## 1.1.60

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.57

## 1.1.59

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.56

## 1.1.58

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.55

## 1.1.57

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.54

## 1.1.56

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.53

## 1.1.55

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.52

## 1.1.54

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.51

## 1.1.53

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.50

## 1.1.52

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.49

## 1.1.51

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.48

## 1.1.50

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.47

## 1.1.49

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.46

## 1.1.48

### Patch Changes

- Updated dependencies []:
  - @fastkit/icon-font-gen@0.13.12
  - @fastkit/tiny-logger@0.13.5
  - @fastkit/vite-kit@0.13.12
  - @fastkit/vui@0.16.45

## 1.1.47

### Patch Changes

- Updated dependencies []:
  - @fastkit/icon-font-gen@0.13.11
  - @fastkit/tiny-logger@0.13.4
  - @fastkit/vite-kit@0.13.11
  - @fastkit/vui@0.16.44

## 1.1.46

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.43

## 1.1.45

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.42

## 1.1.44

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.41

## 1.1.43

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.40

## 1.1.42

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.39

## 1.1.41

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.38

## 1.1.40

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.37

## 1.1.39

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.36

## 1.1.38

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.35

## 1.1.37

### Patch Changes

- Updated dependencies [[`811800c`](https://github.com/dadajam4/fastkit/commit/811800c8aec5dc1236a887e35aa846560b8c40f7)]:
  - @fastkit/vui@0.16.34

## 1.1.36

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.33

## 1.1.35

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.32

## 1.1.34

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.31

## 1.1.33

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.30

## 1.1.32

### Patch Changes

- [#122](https://github.com/dadajam4/fastkit/pull/122) [`d0c96fa`](https://github.com/dadajam4/fastkit/commit/d0c96faf96b6c91bcb8bc0b1ca9d22fc8ede303e) Thanks [@dadajam4](https://github.com/dadajam4)! - Update major and non-major packages

- Updated dependencies [[`d0c96fa`](https://github.com/dadajam4/fastkit/commit/d0c96faf96b6c91bcb8bc0b1ca9d22fc8ede303e)]:
  - @fastkit/vui@0.16.29
  - @fastkit/icon-font-gen@0.13.10
  - @fastkit/tiny-logger@0.13.3
  - @fastkit/vite-kit@0.13.10

## 1.1.31

### Patch Changes

- Updated dependencies [[`5b881b9`](https://github.com/dadajam4/fastkit/commit/5b881b94ce1852c12cc3c8f6954564d5235cba4d)]:
  - @fastkit/tiny-logger@0.13.2
  - @fastkit/vui@0.16.28
  - @fastkit/icon-font-gen@0.13.9
  - @fastkit/vite-kit@0.13.9

## 1.1.30

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.27

## 1.1.29

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.26

## 1.1.28

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.25

## 1.1.27

### Patch Changes

- Updated dependencies [[`1a1edf0`](https://github.com/dadajam4/fastkit/commit/1a1edf067d800500525f0832ac361b7c13e8b365)]:
  - @fastkit/vui@0.16.24

## 1.1.26

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.23

## 1.1.25

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.22

## 1.1.24

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.21

## 1.1.23

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.20

## 1.1.22

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.19

## 1.1.21

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.18

## 1.1.20

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.17

## 1.1.19

### Patch Changes

- Updated dependencies [[`da55ca8`](https://github.com/dadajam4/fastkit/commit/da55ca8725218849d65e06cade30a342ff299059)]:
  - @fastkit/vui@0.16.16

## 1.1.18

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.15
  - @fastkit/icon-font-gen@0.13.8
  - @fastkit/vite-kit@0.13.8

## 1.1.17

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.14

## 1.1.16

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.13

## 1.1.15

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.12

## 1.1.14

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.11

## 1.1.13

### Patch Changes

- Updated dependencies [[`6b4ebd5`](https://github.com/dadajam4/fastkit/commit/6b4ebd5422a41f2a09d8023d8f3c01a385b616de)]:
  - @fastkit/vui@0.16.10

## 1.1.12

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.9

## 1.1.11

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.8

## 1.1.10

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.7

## 1.1.9

### Patch Changes

- Updated dependencies [[`93488f2`](https://github.com/dadajam4/fastkit/commit/93488f21251f32ed5d577f854146815bd6307161)]:
  - @fastkit/vui@0.16.6
  - @fastkit/icon-font-gen@0.13.7
  - @fastkit/vite-kit@0.13.7

## 1.1.8

### Patch Changes

- Updated dependencies [[`49f608b`](https://github.com/dadajam4/fastkit/commit/49f608b9bba80ad081a0018941c60d6ffeddddca)]:
  - @fastkit/vui@0.16.5

## 1.1.7

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.4

## 1.1.6

### Patch Changes

- Updated dependencies [[`04717a8`](https://github.com/dadajam4/fastkit/commit/04717a8b395e07ae14268e2eb2f6c46db575c64d)]:
  - @fastkit/vui@0.16.3

## 1.1.5

### Patch Changes

- Updated dependencies [[`bb78094`](https://github.com/dadajam4/fastkit/commit/bb7809429fecab3e97106c111a1cb7a0c7686f3c)]:
  - @fastkit/vui@0.16.2

## 1.1.4

### Patch Changes

- Updated dependencies [[`b4f0281`](https://github.com/dadajam4/fastkit/commit/b4f0281a2a0cabbc5789f3f158462a3f3e918272)]:
  - @fastkit/vui@0.16.1

## 1.1.3

### Patch Changes

- Updated dependencies [[`326fa29`](https://github.com/dadajam4/fastkit/commit/326fa29bf34fe8501be6c5a4fa190244d1068090)]:
  - @fastkit/vui@0.16.0

## 1.1.2

### Patch Changes

- Updated dependencies [[`53af680`](https://github.com/dadajam4/fastkit/commit/53af680b854d7f5f86c36f1ab51e43043f49eaa5)]:
  - @fastkit/vui@0.15.0

## 1.1.1

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.14.1

## 1.1.0

### Minor Changes

- [#39](https://github.com/dadajam4/fastkit/pull/39) [`40ee82f`](https://github.com/dadajam4/fastkit/commit/40ee82f4501b88e44ad9b67918df2237298493a0) Thanks [@dadajam4](https://github.com/dadajam4)! - Updated Vue to improve type support for slots, etc.
  This improvement is based on the following Vue.js 3.3 release

  https://blog.vuejs.org/posts/vue-3-3

### Patch Changes

- Updated dependencies [[`40ee82f`](https://github.com/dadajam4/fastkit/commit/40ee82f4501b88e44ad9b67918df2237298493a0)]:
  - @fastkit/vui@0.14.0
  - @fastkit/vite-kit@0.13.6
  - @fastkit/icon-font-gen@0.13.6

## 1.0.6

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.13.6
  - @fastkit/icon-font-gen@0.13.5
  - @fastkit/vite-kit@0.13.5

## 1.0.5

### Patch Changes

- Updated dependencies [[`dc6b10a4`](https://github.com/dadajam4/fastkit/commit/dc6b10a4d3279dd24de1f7f1b5113dcec52b63ad)]:
  - @fastkit/vui@0.13.5
  - @fastkit/icon-font-gen@0.13.4
  - @fastkit/vite-kit@0.13.4

## 1.0.4

### Patch Changes

- [#31](https://github.com/dadajam4/fastkit/pull/31) [`8e04503f`](https://github.com/dadajam4/fastkit/commit/8e04503f7acb585f50ceb482af0128e2263a94f9) Thanks [@dadajam4](https://github.com/dadajam4)! - A CSS layer has been added to vue-app-layout to properly override styles.

- Updated dependencies [[`8e04503f`](https://github.com/dadajam4/fastkit/commit/8e04503f7acb585f50ceb482af0128e2263a94f9)]:
  - @fastkit/vui@0.13.4
  - @fastkit/icon-font-gen@0.13.3
  - @fastkit/vite-kit@0.13.3

## 1.0.3

### Patch Changes

- [#29](https://github.com/dadajam4/fastkit/pull/29) [`821790ac`](https://github.com/dadajam4/fastkit/commit/821790acf74c162e584a535a7888e69bd3f1b9eb) Thanks [@dadajam4](https://github.com/dadajam4)! - A bug that was corrupting the loading display of buttons has been fixed by applying a CSS layer.

- Updated dependencies [[`821790ac`](https://github.com/dadajam4/fastkit/commit/821790acf74c162e584a535a7888e69bd3f1b9eb)]:
  - @fastkit/vui@0.13.3

## 1.0.2

### Patch Changes

- Updated dependencies []:
  - @fastkit/icon-font-gen@0.13.2
  - @fastkit/tiny-logger@0.13.1
  - @fastkit/vite-kit@0.13.2
  - @fastkit/vui@0.13.2

## 1.0.1

### Patch Changes

- [#17](https://github.com/dadajam4/fastkit/pull/17) [`8bbadb71`](https://github.com/dadajam4/fastkit/commit/8bbadb7102edbc2bf89df54268c12be5435d5241) Thanks [@dadajam4](https://github.com/dadajam4)! - Editor-related icon settings have been added.

- Updated dependencies [[`8bbadb71`](https://github.com/dadajam4/fastkit/commit/8bbadb7102edbc2bf89df54268c12be5435d5241)]:
  - @fastkit/vui@0.13.1
  - @fastkit/icon-font-gen@0.13.1
  - @fastkit/vite-kit@0.13.1

## 1.0.0

### Minor Changes

- First Release in Repository Migration.
