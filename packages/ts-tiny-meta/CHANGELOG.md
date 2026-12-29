# @fastkit/ts-tiny-meta

## 1.5.1

### Patch Changes

- [#332](https://github.com/dadajam4/fastkit/pull/332) [`3763a46`](https://github.com/dadajam4/fastkit/commit/3763a468353c943f2ae2360b3b8baf9cd6ca6b15) Thanks [@dadajam4](https://github.com/dadajam4)! - Publish from GitHub Actions through npm trusted publishing

  **No functional change.** Releases are now authenticated by the GitHub Actions
  workflow that builds them instead of a long-lived npm token. Every package is
  released once so that npm can validate its new configuration.

## 1.5.0

### Minor Changes

- [#295](https://github.com/dadajam4/fastkit/pull/295) [`f007e40`](https://github.com/dadajam4/fastkit/commit/f007e4056e9a7d2844bd1e5644c4787fc87fdaab) Thanks [@dadajam4](https://github.com/dadajam4)! - Stop handing a symbol reference over as a URL, and carry a preview of what it
  resolves to instead.

  `MetaDocLink.url` documents itself as "only set if a transitionable URL exists".
  It was set unconditionally: `{@link https://example.com Label}` produced a real
  URL, and `{@link Catcher.from from}` produced `"Catcher.from"` — a symbol
  reference, under a field that promises somewhere to navigate to. A consumer that
  believed the field got exactly what it asked for and rendered a dead anchor.

  `url` is now set only for the URL form. A symbol reference goes into a new
  field that says what it is:

  ```ts
  interface MetaDocLink {
    type: MetaDocLinkType;
    name: string;
    /** Only set if a transitionable URL exists */
    url?: string;
    /** The symbol reference as written, such as `"Catcher.from"` */
    target?: string;
    /** Preview of the symbol `target` names */
    summary?: MetaDocLinkSummary;
  }
  ```

  ## Migration

  Anything reading `link.url` for a symbol reference now reads `link.target`, and
  must not use it as an `href`. A reference is not a location; resolving one to a
  page, an anchor or a source URL is the consumer's own decision, which is why
  this package no longer pretends to have made it.

  A tag written without a label — `{@link Api}` — also used to come out with an
  empty `name`, because the label and the reference were read from different
  places and only the label was consulted. `name` now falls back to the reference.

  ## What the preview carries

  A resolved reference brings `summary` along, so that a consumer can show the
  declaration where the reference stands rather than sending the reader away from
  the paragraph that explains it:

  ```ts
  interface MetaDocLinkSummary {
    /** Source text of the referenced declaration */
    text: string;
    /** `true` when `text` was cut short */
    truncated?: boolean;
    /** Description of the declaration, flattened to plain text */
    description?: string;
    /** `true` when the declaration lives in `node_modules` */
    external?: boolean;
  }
  ```

  It is one level deep, and deliberately so. A preview carries the declaration it
  points at, never what that declaration in turn points at, so a cycle between two
  symbols is harmless and the payload cannot grow with the size of the type graph.
  A nested `{@link}` inside a preview's own description collapses to its label for
  the same reason. Declarations are capped at 20 lines, so a reference to a large
  interface cannot drag the whole body along with it; `truncated` says when that
  happened.

  `summary` is absent when the reference does not resolve, which is the signal to
  fall back — plain text reads better than an anchor that goes nowhere. Measured
  over the `@fastkit/catcher` documentation, all 12 references resolve, and the
  previews add 6.8 KB to a 26.0 KB payload.

## 1.4.1

### Patch Changes

- [#272](https://github.com/dadajam4/fastkit/pull/272) [`fe30779`](https://github.com/dadajam4/fastkit/commit/fe30779ffb7f0cb6aaa27efe8330f7e3234a3b16) Thanks [@dadajam4](https://github.com/dadajam4)! - Stop leaking comment syntax into documentation text when a comment contains a `{@link}`.

  `MetaDocPart.text` was built from `node.getText()`, which is the node's span of the **source file** — so on a multi-line comment it carried the `/**` opener and every `*` line prefix along with it.

  The damage was invisible most of the time, because it only showed up when a comment contained a link. Without one, `JSDoc.getComment()` returns a plain string that TypeScript has already stripped; with one, it returns nodes, and the two paths disagreed. Measured on one interface method whose doc opens with a `{@link}` and contains a fenced block:

  |        | before                                                                  | after                                           |
  | ------ | ----------------------------------------------------------------------- | ----------------------------------------------- |
  | part 0 | `"/**\n   * "`                                                          | `""`                                            |
  | part 1 | `"{@link Api.other other}"`                                             | unchanged                                       |
  | part 2 | `", and then some\n   *\n   * ```ts\n   * const a = 1;\n   * ```\n   "` | `", and then some\n\n```ts\nconst a = 1;\n```"` |

  A `JSDocText` node carries a `text` that TypeScript has already stripped, and that is what documentation wants; link nodes keep `getText()`, so `{@link Foo.bar baz}` still appears in the flattened text while `part.link` carries it structured.

  Anything rendering these parts as markdown was getting bullet lists out of those `*` prefixes, and a fenced block inside such a comment was shattered into list items — one fragment being a bare fence with no language. That is what took `pnpm build:docs` down in this repo ([#270](https://github.com/dadajam4/fastkit/issues/270)).

  A consumer that was stripping the prefixes itself can stop.

## 1.4.0

### Minor Changes

- [#249](https://github.com/dadajam4/fastkit/pull/249) [`c777724`](https://github.com/dadajam4/fastkit/commit/c77772464f410be42b195bef8fd7b2b7f8681b25) Thanks [@dadajam4](https://github.com/dadajam4)! - Fix `@fastkit/ts-tiny-meta/client`, whose type reference never resolved.

  The ambient entry described a `*.$types.json` import through an extensionless relative path:

  ```ts
  type SourceFileExports = import('./dist/ts-tiny-meta').SourceFileExports;
  ```

  The build emits `dist/ts-tiny-meta.d.mts`, and an extensionless specifier is never resolved to a `.d.mts`. Consumers with `skipLibCheck: false` got two `TS2307` from inside the package; everyone else got an unchecked type, so the default export of a `*.$types.json` import — the entire purpose of the entry — was not typed at all.

  It now references the package by name (`import('@fastkit/ts-tiny-meta')`), which also stops the path from depending on the emit layout.

  **This can fail a build that used to pass**: member access on an imported `*.$types.json` was unchecked and is now checked against `SourceFileExports` (`refs`, `exports`, `dependencies`). Code reading anything else was already wrong and now says so.

  The two placeholder JSDoc comments in the entry are filled in as well.

## 1.3.2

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

## 1.3.1

### Patch Changes

- [#175](https://github.com/dadajam4/fastkit/pull/175) [`05d8bb4`](https://github.com/dadajam4/fastkit/commit/05d8bb4385811b677e323d2137a6d0e8a65186c5) Thanks [@dadajam4](https://github.com/dadajam4)! - Rebuild with the updated toolchain. No functional changes.

  `tsdown` moved from 0.22.3 to 0.22.14 (and with it rolldown from 1.1.3 to 1.2.0), which changes the emitted output even for packages whose sources are untouched — rolldown hoists some expressions into local bindings, and declaration printing differs in where it wraps lines. Comparing every `dist` file against `main`, built twice per side to filter out the known non-reproducible declaration output, 56 packages differ across 59 `.d.mts`, 26 `.map`, 18 `.mjs` and 1 `.css` file, all of them incidental.

  A few packages here also carry a refreshed dependency range — `fs-extra` 11.4.0, `typescript-eslint` 8.65.0, `eslint-plugin-vue` 10.10.0, `@vanilla-extract/rollup-plugin` 1.5.4. Each stays within the major the previous range already allowed, so resolution does not change for anyone; the declarations are just brought back in line.

  These are published together so the incidental output differences are versioned explicitly, rather than riding along unannounced in whatever release happens to touch these packages next.

## 1.3.0

### Minor Changes

- [#167](https://github.com/dadajam4/fastkit/pull/167) [`edd4249`](https://github.com/dadajam4/fastkit/commit/edd4249e45ebdf39e6f3563a60c1b1c08aef8ea7) Thanks [@dadajam4](https://github.com/dadajam4)! - Declare `typescript` as a peer dependency (`^6.0.0 || ^7.0.0`). Both packages use the TypeScript compiler API and/or expose its types in their published `.d.ts`, so declaring it lets them resolve correctly in an isolated install instead of relying on the dependency being hoisted.

## 1.2.1

### Patch Changes

- [`d63b1af`](https://github.com/dadajam4/fastkit/commit/d63b1af8bf1bb131590ff540af82428cc60aeb7e) Thanks [@dadajam4](https://github.com/dadajam4)! - Strip the dangling `//# sourceMappingURL=*.d.mts.map` comment from emitted declaration files.

  tsdown (rolldown) appends this comment to every `.d.(m)ts` it emits but does not emit the referenced declaration map, so consumers' editors/build tools fail to resolve it. plugboy now removes the comment during build — but only when the referenced map is genuinely absent, so it becomes a no-op automatically if a future tsdown starts emitting real declaration maps.

  Every package in this monorepo is built by plugboy, so this patch re-publishes them all with declaration files that no longer point at a missing map.

- [`cd79340`](https://github.com/dadajam4/fastkit/commit/cd793404582f7fca56798b8dc0e46eafa39bc91b) Thanks [@dadajam4](https://github.com/dadajam4)! - Move the Vite integration plugin to a dedicated `./vite` subpath export, and make the underlying Vite plugin an optional peer dependency.

  The `ViteVanillaExtractPlugin` / `ViteVuePlugin` / `ViteVueJSXPlugin` helpers are no longer exported from the package root — import them from `@fastkit/plugboy-<name>-plugin/vite` instead. Because of this split, the main entry no longer loads the underlying Vite plugin (`@vanilla-extract/vite-plugin`, `@vitejs/plugin-vue`, `@vitejs/plugin-vue-jsx`), so build-only consumers no longer pull it in. These Vite plugins moved from `dependencies` to optional `peerDependencies`; install the corresponding one yourself when using the `/vite` integration.

  `@fastkit/plugboy-vue-plugin`'s Vite helper was also renamed from `ViteVueJSXPlugin` to `ViteVuePlugin` (it wraps `@vitejs/plugin-vue`, not the JSX plugin).

  In addition, the supported `vite` peer dependency range is unified to `^6.0.0 || ^7.0.0 || ^8.0.0` across all Vite-related packages — dropping the untested `^5.0.0`, adding `^8.0.0`, and aligning `@fastkit/vue-tiny-meta` which previously omitted `^8.0.0`.

## 1.2.0

### Minor Changes

- [`b824e71`](https://github.com/dadajam4/fastkit/commit/b824e7136b57649d7958e257c21e8704267380e6) Thanks [@dadajam4](https://github.com/dadajam4)! - Release due to package bundler change. No functional changes included.

- Release accompanying the plugboy bundler migration (tsup → tsdown).

  No API changes are intended for this package. The minor bump exists because the package is rebuilt with the new bundler (tsdown / rolldown), and is published together so any incidental output differences are versioned explicitly.

### Patch Changes

- [`25602cb`](https://github.com/dadajam4/fastkit/commit/25602cbe1493cbeb10456b8b0e7680983d9e2ed7) Thanks [@dadajam4](https://github.com/dadajam4)! - Update dependencies and apply the associated fixes.

## 1.2.0-next.1

### Patch Changes

- Update dependencies and apply the associated fixes.

## 1.2.0-next.0

### Minor Changes

- Release due to package bundler change. No functional changes included.

## 1.1.0

### Minor Changes

- Updated major dependencies.

## 1.0.0

### Major Changes

- [#153](https://github.com/dadajam4/fastkit/pull/153) [`2a9ac68`](https://github.com/dadajam4/fastkit/commit/2a9ac68653d4335d761d958a4061098218faaa0e) Thanks [@nkenji09](https://github.com/nkenji09)! - Now supports Vite 7 series

## 1.0.0-next.0

### Major Changes

- [#153](https://github.com/dadajam4/fastkit/pull/153) [`c650b4a`](https://github.com/dadajam4/fastkit/commit/c650b4a3813c891b5e21c6dd68cac981ac01d465) Thanks [@nkenji09](https://github.com/nkenji09)! - Now supports Vite 7 series

## 0.3.0

### Minor Changes

- [#148](https://github.com/dadajam4/fastkit/pull/148) [`8b66410`](https://github.com/dadajam4/fastkit/commit/8b66410e3423016c76956f772b86426dec99a0e7) Thanks [@nkenji09](https://github.com/nkenji09)! - 依存パッケージのアップデートを行いました

## 0.2.6

### Patch Changes

- Dependency updates only.

## 0.2.5

### Patch Changes

- Updated dependencies.

## 0.2.4

### Patch Changes

- Updated dependencies.

## 0.2.3

### Patch Changes

- Updated dependencies only.

## 0.2.2

### Patch Changes

- Updated major dependencies.

## 0.2.1

### Patch Changes

- Reverted the removal of the `main` field that was introduced in the previous release and restored support for the old `moduleResolution`.

## 0.2.0

### Minor Changes

- This release includes no functional changes, but it contains the following important updates:
  - Now adheres to ES Modules and the latest TypeScript standards, and the output for the `main` field and `typesVersions` is no longer generated.

## 0.1.8

### Patch Changes

- Refactored internal implementation due to a review of ESLint rules, with no changes to the specifications.

## 0.1.7

### Patch Changes

- Resolved an issue where the Watcher process did not terminate properly in Vite's Production build, leading to build failures in tools like Storybook.

## 0.1.6

### Patch Changes

- [#122](https://github.com/dadajam4/fastkit/pull/122) [`d0c96fa`](https://github.com/dadajam4/fastkit/commit/d0c96faf96b6c91bcb8bc0b1ca9d22fc8ede303e) Thanks [@dadajam4](https://github.com/dadajam4)! - Update major and non-major packages

## 0.1.5

### Patch Changes

- [#120](https://github.com/dadajam4/fastkit/pull/120) [`5b881b9`](https://github.com/dadajam4/fastkit/commit/5b881b94ce1852c12cc3c8f6954564d5235cba4d) Thanks [@dadajam4](https://github.com/dadajam4)! - JSDocs were added and no-console lint improvements were made.

## 0.1.4

### Patch Changes

- [#49](https://github.com/dadajam4/fastkit/pull/49) [`53af680`](https://github.com/dadajam4/fastkit/commit/53af680b854d7f5f86c36f1ab51e43043f49eaa5) Thanks [@dadajam4](https://github.com/dadajam4)! - Clean up unnecessary TYPE text.

## 0.1.3

### Patch Changes

- [#47](https://github.com/dadajam4/fastkit/pull/47) [`84602ce`](https://github.com/dadajam4/fastkit/commit/84602ce0512c744d0e9e1e7a8f78acf383e03076) Thanks [@dadajam4](https://github.com/dadajam4)! - Omit namespace in type string.

## 0.1.2

### Patch Changes

- [#45](https://github.com/dadajam4/fastkit/pull/45) [`c6aee31`](https://github.com/dadajam4/fastkit/commit/c6aee31d3393bc07bdca5a08e04919e847932698) Thanks [@dadajam4](https://github.com/dadajam4)! - Plug-ins can now be set up in Workspace.

## 0.1.1

### Patch Changes

- [#39](https://github.com/dadajam4/fastkit/pull/39) [`40ee82f`](https://github.com/dadajam4/fastkit/commit/40ee82f4501b88e44ad9b67918df2237298493a0) Thanks [@dadajam4](https://github.com/dadajam4)! - Dependencies have been updated.

## 0.1.0

### Minor Changes

- [#20](https://github.com/dadajam4/fastkit/pull/20) [`934ea01d`](https://github.com/dadajam4/fastkit/commit/934ea01d72a19392a3b494d5308fa90cccb357ab) Thanks [@dadajam4](https://github.com/dadajam4)! - Initial release
