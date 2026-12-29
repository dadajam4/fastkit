# @fastkit/vui

## 1.10.1

### Patch Changes

- [#334](https://github.com/dadajam4/fastkit/pull/334) [`ed93f6c`](https://github.com/dadajam4/fastkit/commit/ed93f6c975a2fdd55f5a50e62098e5dd49cb5f0a) Thanks [@xiaoyangshuya](https://github.com/xiaoyangshuya)! - Allow the `hinttipDelay` UI setting in `@fastkit/vui` to take effect

  `FormNodeWrapper` previously filled in a default of `500` when the
  `hinttipDelay` prop was omitted, so `VFormControl` never fell back to
  `vui.setting('hinttipDelay')`. In addition, `mergeVuiServiceUISettings` checked
  truthiness instead of nullishness and dropped `hinttipDelay: 0`.

  - `@fastkit/vue-form-control`: leave `FormNodeWrapper.hinttipDelay` as
    `undefined` when the prop is not provided.
  - `@fastkit/vui`: check `value != null` in `mergeVuiServiceUISettings` so `0`
    is preserved.

- Updated dependencies [[`733d6f3`](https://github.com/dadajam4/fastkit/commit/733d6f3b9a97486666d61e74a5ead87566ab0c94), [`ed93f6c`](https://github.com/dadajam4/fastkit/commit/ed93f6c975a2fdd55f5a50e62098e5dd49cb5f0a)]:
  - @fastkit/vue-scroller@1.0.4
  - @fastkit/vue-form-control@1.1.2

## 1.10.0

### Minor Changes

- [#330](https://github.com/dadajam4/fastkit/pull/330) [`111251d`](https://github.com/dadajam4/fastkit/commit/111251dd884ce7b54e327b8d08f3e22a14d937cb) Thanks [@dadajam4](https://github.com/dadajam4)! - Call `onClick` on link components that have `target` or are clicked with a modifier key

  `VButton`, `VCard`, `VListTile`, `VChip`, `VAvatar` and `VLink` silently skipped
  `onClick` when they had `href` or `to` and the link had `target`, or was clicked
  with Ctrl, Meta, Shift or Alt. It is now called. The browser still handles the
  navigation, and `guard` is still not called in these cases.

  **Check your code.** If one of these has both `target` and `onClick`, `onClick`
  now runs on a normal click too. To keep the new tab from opening, call
  `event.preventDefault()` in `onClick`.

### Patch Changes

- Updated dependencies [[`111251d`](https://github.com/dadajam4/fastkit/commit/111251dd884ce7b54e327b8d08f3e22a14d937cb)]:
  - @fastkit/vue-action@1.2.0

## 1.9.0

### Minor Changes

- [#320](https://github.com/dadajam4/fastkit/pull/320) [`4c2343f`](https://github.com/dadajam4/fastkit/commit/4c2343f39b1d63e765c7418a301cd7b130b61659) Thanks [@schwarz9791](https://github.com/schwarz9791)! - - `VDisabledReason`'s `disabled` now tells whether the target is disabled and takes precedence over DOM detection. It replaces the `disabled` inherited from the menu props, which had no effect. Callers that passed it see the new behavior: `false` hides the reason even on a disabled target, and `true` activates the tooltip and the overlay (which catches clicks) on an enabled one.

### Patch Changes

- Updated dependencies [[`4c2343f`](https://github.com/dadajam4/fastkit/commit/4c2343f39b1d63e765c7418a301cd7b130b61659)]:
  - @fastkit/vue-disabled-reason@1.1.0

## 1.8.0

### Minor Changes

- [#309](https://github.com/dadajam4/fastkit/pull/309) [`f54f7af`](https://github.com/dadajam4/fastkit/commit/f54f7af8bd3817fef668136bae2849f27fae3908) Thanks [@dadajam4](https://github.com/dadajam4)! - Stop form fields from dropping `infoAppends` and `hinttipDelay`

  Form fields declare the `infoAppends` and `hinttipDelay` props but never passed
  them on to `VFormControl`, so both were ignored. `VTextField`, `VTextarea`,
  `VNumberField` and `VWysiwygEditor` also replaced the `infoAppends` slot with
  their character counter, so the slot was ignored too.

  - Every form field now passes `infoAppends` and `hinttipDelay` to
    `VFormControl`.
  - The fields with a counter render the caller's `infoAppends` (prop or slot) in
    front of the counter.
  - `.v-form-control__appends` now sizes to its content and spaces its items
    apart. It used to shrink to the narrowest width, which broke text into one
    character per line.

- [#309](https://github.com/dadajam4/fastkit/pull/309) [`f54f7af`](https://github.com/dadajam4/fastkit/commit/f54f7af8bd3817fef668136bae2849f27fae3908) Thanks [@dadajam4](https://github.com/dadajam4)! - Show warnings on form nodes without blocking submission

  A form node takes a new `warningMessages` prop (`string | string[]`), next to
  `errorMessages`. Warnings are shown to the user like errors, but they do not
  make the node invalid, do not fail `validate()` and do not block form
  submission. A `warning` prop, next to `error`, forces the warning state without
  a message.

  ```tsx
  <VTextField
    v-model={price.value}
    warningMessages={
      price.value >= 100000 ? 'Is this amount correct?' : undefined
    }
  />
  ```

  Warnings are routed by the same settings as errors, so no new configuration is
  needed:

  - They follow `showOwnValidationMessages`, and a form group or wrapper with
    `collectValidationMessages` collects them the way it collects errors.
  - A detached node's warnings stay with that node.
  - While a node has an error, its own warnings are not shown. Warnings of other
    nodes are unaffected.

  **`@fastkit/vue-form-control`**

  - Form node props: `warningMessages` and `warning`.
  - `FormNodeControl`: `warnings`, `warningMessages`, `firstWarningMessage`,
    `hasMyWarning` (also `true` with the `warning` prop), and `warned` (this node
    or a descendant has a warning; it is independent of `invalid`).
  - `FormGroupControl`: `warningMessages` also collects the warnings of nodes
    that have no error.
  - `FormNodeWrapper`: `warned`, `warningMessages`, `firstWarningMessage` and
    `renderFirstWarning()`. `renderMessage()` now shows the first error, then the
    first warning, then the hint.
  - New types `FormNodeWarning` and `FormNodeWarningMessageSource`.

  **`@fastkit/vui`**

  Every form component shows warnings in the `warningScope` color (`warning` by
  default), below errors in precedence: `VTextField`, `VTextarea`, `VNumberField`,
  `VSelect`, `VFileInput`, `VCheckbox`, `VCheckboxGroup`, `VRadioGroup`,
  `VSwitch`, `VSwitchGroup` and anything else built on `VFormControl` or
  `VControlField`.

  - The warning state draws its label, message, field lines and checkable icon
    with the scope's `outlineText` color and falls back to its main color, since
    a warning color is often too light to read on the page background. Errors
    keep using the main color.
  - New state classes: `v-form-control--warned`, `v-control-field--warned`,
    `v-checkable--warned` and `v-form--warned`.
  - `VCheckable` takes a `warned` prop.
  - `VuiColorProvider` gains `warning`, and `className()` accepts `'warning'`.
    A custom provider supplied through `VuiColorProviderInjectionKey` must add
    `warning`.

- [#309](https://github.com/dadajam4/fastkit/pull/309) [`f54f7af`](https://github.com/dadajam4/fastkit/commit/f54f7af8bd3817fef668136bae2849f27fae3908) Thanks [@dadajam4](https://github.com/dadajam4)! - Rename the settings that decide where validation messages are rendered

  `showOwnErrors` and `collectErrorMessages` decide which component renders a
  node's validation messages, not whether a node has errors. They are renamed so
  the names keep describing that as messages other than errors are added:

  | Before                 | After                       | Where                                                                                 |
  | ---------------------- | --------------------------- | ------------------------------------------------------------------------------------- |
  | `showOwnErrors`        | `showOwnValidationMessages` | form node prop and `FormNodeControl` getter                                           |
  | `collectErrorMessages` | `collectValidationMessages` | form group / form node wrapper prop and `FormGroupControl` / `FormNodeWrapper` getter |

  Behavior is unchanged. The old names are removed without aliases.

  **Migration**

  Replace the old names in templates, JSX and code that reads the getters:

  ```diff
  - <VFormGroup collectErrorMessages>
  -   <VTextField showOwnErrors={false} />
  + <VFormGroup collectValidationMessages>
  +   <VTextField showOwnValidationMessages={false} />
    </VFormGroup>
  ```

  In templates, the kebab-case forms change accordingly:
  `show-own-errors` → `show-own-validation-messages`,
  `collect-error-messages` → `collect-validation-messages`.

  The getters that return the collected messages (`errorMessages`,
  `firstErrorMessage`) keep their names.

### Patch Changes

- Updated dependencies [[`f54f7af`](https://github.com/dadajam4/fastkit/commit/f54f7af8bd3817fef668136bae2849f27fae3908), [`f54f7af`](https://github.com/dadajam4/fastkit/commit/f54f7af8bd3817fef668136bae2849f27fae3908), [`f54f7af`](https://github.com/dadajam4/fastkit/commit/f54f7af8bd3817fef668136bae2849f27fae3908)]:
  - @fastkit/vue-form-control@1.1.0
  - @fastkit/color-scheme-gen@1.4.0

## 1.7.3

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

- Updated dependencies [[`6195a84`](https://github.com/dadajam4/fastkit/commit/6195a846e39cd9bf81a50040a22557f02cf6389e), [`e9da85f`](https://github.com/dadajam4/fastkit/commit/e9da85f5a48cfb0d63459144262f77d62775e980), [`e9da85f`](https://github.com/dadajam4/fastkit/commit/e9da85f5a48cfb0d63459144262f77d62775e980), [`ee05da9`](https://github.com/dadajam4/fastkit/commit/ee05da94bf4d7de98c005c343441400126b3614d)]:
  - @fastkit/vue-color-scheme@1.0.1
  - @fastkit/helpers@1.1.0
  - @fastkit/tiny-logger@1.1.0
  - @fastkit/vue-location@1.1.0

## 1.7.2

### Patch Changes

- Updated dependencies [[`023bebd`](https://github.com/dadajam4/fastkit/commit/023bebd6352f4bb18e6944dc72d2fd52e233e411)]:
  - @fastkit/dom@1.0.0
  - @fastkit/helpers@1.0.0
  - @fastkit/rules@1.0.0
  - @fastkit/stylebase@1.0.0
  - @fastkit/tiny-logger@1.0.0
  - @fastkit/vue-action@1.0.0
  - @fastkit/vue-app-layout@1.0.0
  - @fastkit/vue-body-scroll-lock@1.0.0
  - @fastkit/vue-click-outside@1.0.0
  - @fastkit/vue-color-scheme@1.0.0
  - @fastkit/vue-disabled-reason@1.0.0
  - @fastkit/vue-form-control@1.0.0
  - @fastkit/vue-keyboard@1.0.0
  - @fastkit/vue-loading@1.0.0
  - @fastkit/vue-location@1.0.0
  - @fastkit/vue-media-match@1.0.0
  - @fastkit/vue-resize@1.0.0
  - @fastkit/vue-scroller@1.0.0
  - @fastkit/vue-stack@1.0.0
  - @fastkit/vue-transitions@1.0.0
  - @fastkit/vue-utils@1.0.0
  - @fastkit/color-scheme@2.2.4
  - @fastkit/color-scheme-gen@1.3.3
  - @fastkit/media-match-gen@1.3.3

## 1.7.1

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

- [#213](https://github.com/dadajam4/fastkit/pull/213) [`02ed660`](https://github.com/dadajam4/fastkit/commit/02ed660f4e06be90dceb2664d341d67f1136fe6e) Thanks [@dadajam4](https://github.com/dadajam4)! - Restore the breakpoint-suffixed after-effects classes

  Since the after-effects stylesheets moved from the legacy `@import` to the
  module system, `@fastkit/vui/after-effects.scss` emitted only the unsuffixed
  utility classes. Every `--<breakpoint>` variant -- `grid-size-6--md`,
  `grid-size-12--xs`, the responsive spacing and text classes -- was missing from
  the built CSS.

  A grid item declared per-breakpoint therefore matched no width rule at all:

  ```tsx
  <VGridItem size={{ xs: 12, md: 6 }} />
  // class="... grid-size-12--xs grid-size-6--md" -- neither class existed
  ```

  The item collapsed to its content width with nothing logged, so the layout
  broke silently.

  `mq-each`, which loops over a project's own breakpoints, comes from the
  media-match Sass that `@fastkit/vite-plugin-vui` generates and injects into
  every entry stylesheet. Under `@import` that reached the sub-stylesheets;
  under `@use` each of them has its own scope, and the `mixin-exists` guard they
  carried turned the loss into missing CSS instead of a build error. The loop now
  runs in `after-effects.scss` itself -- the entry the injection actually reaches
  -- and the emitted CSS is identical to what the legacy `@import` produced,
  declaration order included. When no `mq-each` is in scope the stylesheet now
  warns rather than dropping the variants quietly.

  No change is needed in projects that use `@fastkit/vite-plugin-vui`.

  `@fastkit/vui/after-effects/{display-flow,text,spacing}.scss` are now
  mixin-only: importing one directly no longer emits CSS on its own. Import
  `@fastkit/vui/after-effects.scss` instead, or `@include` the mixin the module
  exports (`display-flow.display-flow`, `text.text`, `spacing.spacing`), passing
  a breakpoint suffix if you drive the loop yourself.

- Updated dependencies [[`02ed660`](https://github.com/dadajam4/fastkit/commit/02ed660f4e06be90dceb2664d341d67f1136fe6e)]:
  - @fastkit/color-scheme-gen@1.3.1
  - @fastkit/media-match-gen@1.3.1

## 1.7.0

### Minor Changes

- [#202](https://github.com/dadajam4/fastkit/pull/202) [`71bba8f`](https://github.com/dadajam4/fastkit/commit/71bba8fdfb1dbaeb0f337814c0f067402f294cb5) Thanks [@dadajam4](https://github.com/dadajam4)! - Ship a pre-generated Material Design Icons webfont, so the common case needs no generation.

  The runtime only ever needed the _generated_ artifacts — a woff2, the CSS mapping class names to code points, and the list of names. It never needed `@mdi/svg`. But because `@fastkit/vite-plugin-vui`'s default entry was the `"@mdi"` sentinel, every project on the stock configuration had to obtain 7,447 SVG files (~31MB) at build time and generate its own copy: 402KB of woff2, 441KB of CSS and a 14,910-line name map, to end up referencing perhaps 140 icons. Worse, `@fastkit/icon-font-gen` reached those SVGs by running `pnpm add @mdi/svg` _during the build_, which fails with `ERR_PNPM_INCLUDED_DEPS_CONFLICT` in a container image built with `--prod`, where the devDependency was pruned.

  The font is generated once, here, from a devDependency of this package alone, and published in `dist/icon-font/`:

  ```ts
  import '@fastkit/vui/icon-font/index.css'; // @font-face + the icon classes
  import '@fastkit/vui/icon-font/index.mjs'; // registers the names; carries their types
  ```

  `@fastkit/vite-plugin-vui` writes both lines into `.vui/installer.ts`, so nothing changes in a project's own source. The second import is what puts the `IconNameMap` augmentation in the project's program — which is why generation staying opt-in matters: a project that supplies its own SVGs never imports it, and `IconName` remains exactly its own names rather than 7,447 MDI glyphs it does not load.

  **Licensing.** The font is Apache-2.0, from `@mdi/svg` by the Pictogrammers icon group, and is declared separately from this package's own MIT license. `dist/icon-font/` carries the full license text (Apache-2.0 §4(a)), upstream's own license file, the modification notice required by §4(b) — SVGs converted to a woff2, glyphs assigned Private Use Area code points, a stylesheet generated — and a trademark note for the brand marks the set includes. `@mdi/svg` ships no `NOTICE` file, so §4(d) does not apply.

  **Migration.** None for a project using `@fastkit/vite-plugin-vui`: rebuild and `.vui/icon-font/` is simply no longer generated. You can drop `@mdi/svg` if you had added it yourself, and `@fastkit/icon-font-gen` unless you pass `iconFont`.

## 1.6.0

### Minor Changes

- [#196](https://github.com/dadajam4/fastkit/pull/196) [`2fcdd66`](https://github.com/dadajam4/fastkit/commit/2fcdd6634e2583235f710074adf1c0cb648a9099) Thanks [@dadajam4](https://github.com/dadajam4)! - Own `@fastkit/icon-font`, `@fastkit/color-scheme` and `@fastkit/media-match`, so a project using this kit does not have to declare them.

  This package exposes their types in its own public types — icon names on `VIcon`, color scopes across the component surface, media-match keys — 32 references in the published `.d.mts`. The generated code in a consuming project then **augments** those types to replace the placeholders (`IconName`, `ScopeName`, …) with the project's real values.

  A module augmentation only applies to the copy of the module it resolves, and the generated tree used to name the three leaf packages directly. Since pnpm places into a project's `node_modules` only what the project itself declares, that made all three a requirement of every project using this kit — three packages to declare, and to keep at versions that deduplicate against the copies this package resolves. A range skew silently produced two copies: the augmentation applied to the one the app could see while this package's own types kept their placeholders, giving a wall of `TS2322: Type '"mdi-check"' is not assignable to type '"__IconName__"'` with nothing wrong at the site it points to.

  `@fastkit/vite-plugin-vui` now generates code that names `@fastkit/vui` alone. So the three are held here as `dependencies`, and this package re-exports what the generated code needs. TypeScript resolves an augmentation target through a re-export to the interface it aliases, so `declare module '@fastkit/vui'` still merges into the interfaces `@fastkit/icon-font`, `@fastkit/color-scheme` and `@fastkit/media-match` declare — one copy, resolved by this package, with no version range for a project to get wrong.

  **Migration.** Remove them from your project unless you import them yourself:

  ```sh
  pnpm remove @fastkit/icon-font @fastkit/color-scheme @fastkit/media-match
  ```

  Regenerate afterwards (delete `.vui/`, or just run the build) so the generated tree names `@fastkit/vui`. Using `@fastkit/vue-color-scheme` or `@fastkit/vue-media-match` directly, rather than through this kit, still requires their respective peer.

### Patch Changes

- Updated dependencies [[`a879812`](https://github.com/dadajam4/fastkit/commit/a8798127ed358898d3e7315d54fff9f6d61e5838), [`d224120`](https://github.com/dadajam4/fastkit/commit/d224120639a248468c69d83f2791983cb61c248c), [`a879812`](https://github.com/dadajam4/fastkit/commit/a8798127ed358898d3e7315d54fff9f6d61e5838), [`2fcdd66`](https://github.com/dadajam4/fastkit/commit/2fcdd6634e2583235f710074adf1c0cb648a9099), [`a879812`](https://github.com/dadajam4/fastkit/commit/a8798127ed358898d3e7315d54fff9f6d61e5838), [`d224120`](https://github.com/dadajam4/fastkit/commit/d224120639a248468c69d83f2791983cb61c248c), [`2fcdd66`](https://github.com/dadajam4/fastkit/commit/2fcdd6634e2583235f710074adf1c0cb648a9099), [`d224120`](https://github.com/dadajam4/fastkit/commit/d224120639a248468c69d83f2791983cb61c248c)]:
  - @fastkit/color-scheme-gen@1.3.0
  - @fastkit/helpers@0.17.0
  - @fastkit/media-match-gen@1.3.0
  - @fastkit/vue-color-scheme@0.19.0
  - @fastkit/vue-location@0.7.4
  - @fastkit/vue-media-match@0.18.0
  - @fastkit/vue-stack@0.20.5
  - @fastkit/dom@0.4.2
  - @fastkit/rules@0.16.3
  - @fastkit/tiny-logger@0.16.3
  - @fastkit/vue-action@0.6.4
  - @fastkit/vue-app-layout@0.19.6
  - @fastkit/vue-body-scroll-lock@0.5.3
  - @fastkit/vue-form-control@0.25.3
  - @fastkit/vue-loading@0.18.6
  - @fastkit/vue-resize@0.5.3
  - @fastkit/vue-transitions@0.5.3
  - @fastkit/vue-utils@0.18.4

## 1.5.3

### Patch Changes

- [#180](https://github.com/dadajam4/fastkit/pull/180) [`406f96d`](https://github.com/dadajam4/fastkit/commit/406f96d74bd9ce0fdbfca36a03ef4b83342abfaf) Thanks [@dadajam4](https://github.com/dadajam4)! - Preserve the authored `@layer` order through the CSS transform.

  lightningcss drops a name from an `@layer a, b, c;` statement when a block for that layer follows in the same stylesheet — the block establishes the same order, so the name is redundant. That reasoning holds for a standalone document. It does not hold for a library stylesheet whose statement _also_ orders layers belonging to other packages: once the name is gone, the layer's position is decided by wherever its own block lands relative to those other packages' stylesheets, and the authored order is lost.

  `@fastkit/vui` declares `@layer vui-normalize, vui-color-scheme, vue-disabled-reason, vue-loading, vue-app-layout, vui;`, of which only `vui-normalize` and `vui` have blocks in the file. Both were being pruned, so the published `vui.css` declared four layers instead of six and `vui-normalize` was established _after_ `vui-color-scheme` / `vue-disabled-reason` / `vue-loading` — promoting the reset layer above the packages it is supposed to lose to, which showed up as changed component styling (buttons, among others).

  `preserve-css-imports` now records the layer names of every `@layer a, b;` statement before tsdown's CSS pipeline can prune them, and re-emits them, in their declared order, at the top of each stylesheet in `writeBundle`. Names the emitted stylesheet still declares on its own are appended after them.

  The capture is a `transform` hook declared `order: 'pre'`, which runs ahead of tsdown's CSS handling even though that is registered as a _pre plugin_ — hook order wins over plugin order. It is the only point that sees the CSS of every stylesheet in the graph, including a virtual one another plugin supplies from `load`: vanilla-extract generates its `@layer` statements into such a module, and for a package built entirely from `.css.ts` that generated statement is the only record of the intended order.

  Each stylesheet's declarations are read as a set of "must come before" constraints and merged by topological sort, rather than concatenated with repeats dropped. A name's first appearance is rarely where its order is decided: vanilla-extract re-declares a layer at the top of _every_ stylesheet that puts a rule in it, so a single `@layer that-one;` from some component is seen before the module that declares how all the layers relate — and taking first appearances would let that component decide the layer's position. The sequences are visited in module execution order, which decides which one wins a contradiction and how otherwise-free names are ordered.

  This regressed when a build `target` was first declared: before that, lightningcss transformed nothing at all (`@tsdown/css` returns early with no target, no `lightningcss` options and no minification), so the statement survived untouched.

  `vui.css` grows by the 20 bytes of the two restored names; its rules are unchanged.

- Updated dependencies [[`406f96d`](https://github.com/dadajam4/fastkit/commit/406f96d74bd9ce0fdbfca36a03ef4b83342abfaf)]:
  - @fastkit/vue-app-layout@0.19.4
  - @fastkit/vue-disabled-reason@0.3.3

## 1.5.2

### Patch Changes

- [#178](https://github.com/dadajam4/fastkit/pull/178) [`b1feb84`](https://github.com/dadajam4/fastkit/commit/b1feb84f16f5a03c105f85f38cc246fc35561861) Thanks [@dadajam4](https://github.com/dadajam4)! - Emit the vendor prefixes the supported browsers still need.

  No build target was declared anywhere, so tsdown applied no syntax lowering and lightningcss added no prefixes. The published stylesheets shipped bare `user-select`, which Safari ignores without `-webkit-`, along with `text-fill-color`, `text-size-adjust` and `text-decoration`. Consumers only got working output when their own bundler happened to re-process the CSS with a suitable target — an implicit dependency on someone else's default.

  `plugboy.project.ts` now declares one browser support policy for every workspace: Baseline "widely available" as of two years ago, resolved with `browserslist "baseline 2024"` (chrome130 / edge130 / firefox132 / safari18.2 / ios18.2), plus `node22.12`. `css.target` inherits it, so syntax lowering and prefixing always agree with the same list, and the policy is reviewed and bumped on a schedule rather than hardcoded per stylesheet.

  Only these five packages ship CSS that changes; every package's JavaScript output is byte-identical, since the syntax in use is already supported by the declared targets.

- Updated dependencies [[`b1feb84`](https://github.com/dadajam4/fastkit/commit/b1feb84f16f5a03c105f85f38cc246fc35561861)]:
  - @fastkit/vue-loading@0.18.5
  - @fastkit/vue-scroller@0.18.3
  - @fastkit/vue-stack@0.20.4

## 1.5.1

### Patch Changes

- [#175](https://github.com/dadajam4/fastkit/pull/175) [`05d8bb4`](https://github.com/dadajam4/fastkit/commit/05d8bb4385811b677e323d2137a6d0e8a65186c5) Thanks [@dadajam4](https://github.com/dadajam4)! - Emit Sass stylesheets in a deterministic order.

  `rollup-plugin-sass` appends each stylesheet to a flat array from its `transform` hook and joins that array as-is. rolldown runs `transform` concurrently, so the array ended up in whatever order the transforms happened to finish, and building the same sources twice produced CSS with the rule blocks in a different order — which matters, because that order is the cascade order. Building this repo three times produced three different `vui.css` files.

  The plugin now joins the collected entries in the bundle's module execution order, which is already stable. Every stylesheet is a module in the graph, so the order is fully determined; anything the graph does not account for keeps its collected order, after the entries that could be placed.

  No rules are added, removed or rewritten — only reordered. This was verified during the build for all five affected packages: the byte length is unchanged and the set of rule blocks is an exact permutation of the previous output. The patch bumps for the CSS-emitting packages are there because their published `.css` changes order.

- Updated dependencies [[`05d8bb4`](https://github.com/dadajam4/fastkit/commit/05d8bb4385811b677e323d2137a6d0e8a65186c5), [`05d8bb4`](https://github.com/dadajam4/fastkit/commit/05d8bb4385811b677e323d2137a6d0e8a65186c5)]:
  - @fastkit/vue-stack@0.20.3
  - @fastkit/vue-loading@0.18.4
  - @fastkit/vue-scroller@0.18.2
  - @fastkit/color-scheme@2.2.3
  - @fastkit/color-scheme-gen@1.2.2
  - @fastkit/helpers@0.16.2
  - @fastkit/icon-font@2.2.3
  - @fastkit/media-match@2.2.3
  - @fastkit/media-match-gen@1.2.2
  - @fastkit/rules@0.16.2
  - @fastkit/tiny-logger@0.16.2
  - @fastkit/vue-action@0.6.3
  - @fastkit/vue-app-layout@0.19.3
  - @fastkit/vue-body-scroll-lock@0.5.2
  - @fastkit/vue-click-outside@0.5.2
  - @fastkit/vue-color-scheme@0.18.3
  - @fastkit/vue-disabled-reason@0.3.2
  - @fastkit/vue-form-control@0.25.2
  - @fastkit/vue-keyboard@0.5.2
  - @fastkit/vue-location@0.7.3
  - @fastkit/vue-media-match@0.17.2
  - @fastkit/vue-resize@0.5.2
  - @fastkit/vue-transitions@0.5.2
  - @fastkit/vue-utils@0.18.3

## 1.5.0

### Minor Changes

- [#167](https://github.com/dadajam4/fastkit/pull/167) [`edd4249`](https://github.com/dadajam4/fastkit/commit/edd4249e45ebdf39e6f3563a60c1b1c08aef8ea7) Thanks [@dadajam4](https://github.com/dadajam4)! - Add a `builtins.css` export (`@fastkit/vui/builtins.css`) that aggregates the built-in component stylesheets VUI depends on. Tooling can now pull the built-in styles through VUI itself instead of reaching into its individual dependencies.

### Patch Changes

- Updated dependencies [[`edd4249`](https://github.com/dadajam4/fastkit/commit/edd4249e45ebdf39e6f3563a60c1b1c08aef8ea7), [`edd4249`](https://github.com/dadajam4/fastkit/commit/edd4249e45ebdf39e6f3563a60c1b1c08aef8ea7)]:
  - @fastkit/vue-loading@0.18.3
  - @fastkit/color-scheme@2.2.2
  - @fastkit/icon-font@2.2.2
  - @fastkit/media-match@2.2.2

## 1.4.2

### Patch Changes

- [#166](https://github.com/dadajam4/fastkit/pull/166) [`88d561b`](https://github.com/dadajam4/fastkit/commit/88d561be563b26a9b1347f97b3eb9c21a3ef8730) Thanks [@dadajam4](https://github.com/dadajam4)! - Fix peer dependency ranges that had drifted behind the versions actually built against.

  - `vue-router`: widen the peer range from `^4.4.0` to `^4.4.0 || ^5.0.0` across the packages that declare it. Development moved to `vue-router@5.1.0`, but the peer range still only allowed the v4 major, which excluded v5 for consumers and pulled a stale `vue-router@4.6.4` into the lockfile via `@fastkit/vui-wysiwyg`. Both majors are now supported.
  - `@unhead/vue` (`@fastkit/vue-color-scheme`): bump the peer range from `^1.8.0` to `^3.0.0` to match the `3.1.3` version used in development. The previous range was two majors behind and emitted spurious peer warnings.

- Updated dependencies [[`88d561b`](https://github.com/dadajam4/fastkit/commit/88d561be563b26a9b1347f97b3eb9c21a3ef8730)]:
  - @fastkit/vue-action@0.6.2
  - @fastkit/vue-app-layout@0.19.2
  - @fastkit/vue-loading@0.18.2
  - @fastkit/vue-location@0.7.2
  - @fastkit/vue-stack@0.20.2
  - @fastkit/vue-utils@0.18.2
  - @fastkit/vue-color-scheme@0.18.2

## 1.4.1

### Patch Changes

- [`d63b1af`](https://github.com/dadajam4/fastkit/commit/d63b1af8bf1bb131590ff540af82428cc60aeb7e) Thanks [@dadajam4](https://github.com/dadajam4)! - Strip the dangling `//# sourceMappingURL=*.d.mts.map` comment from emitted declaration files.

  tsdown (rolldown) appends this comment to every `.d.(m)ts` it emits but does not emit the referenced declaration map, so consumers' editors/build tools fail to resolve it. plugboy now removes the comment during build — but only when the referenced map is genuinely absent, so it becomes a no-op automatically if a future tsdown starts emitting real declaration maps.

  Every package in this monorepo is built by plugboy, so this patch re-publishes them all with declaration files that no longer point at a missing map.

- Updated dependencies [[`d63b1af`](https://github.com/dadajam4/fastkit/commit/d63b1af8bf1bb131590ff540af82428cc60aeb7e)]:
  - @fastkit/color-scheme@2.2.1
  - @fastkit/color-scheme-gen@1.2.1
  - @fastkit/dom@0.4.1
  - @fastkit/helpers@0.16.1
  - @fastkit/icon-font@2.2.1
  - @fastkit/media-match@2.2.1
  - @fastkit/media-match-gen@1.2.1
  - @fastkit/rules@0.16.1
  - @fastkit/tiny-logger@0.16.1
  - @fastkit/vue-action@0.6.1
  - @fastkit/vue-app-layout@0.19.1
  - @fastkit/vue-body-scroll-lock@0.5.1
  - @fastkit/vue-click-outside@0.5.1
  - @fastkit/vue-color-scheme@0.18.1
  - @fastkit/vue-disabled-reason@0.3.1
  - @fastkit/vue-form-control@0.25.1
  - @fastkit/vue-keyboard@0.5.1
  - @fastkit/vue-loading@0.18.1
  - @fastkit/vue-location@0.7.1
  - @fastkit/vue-media-match@0.17.1
  - @fastkit/vue-resize@0.5.1
  - @fastkit/vue-scroller@0.18.1
  - @fastkit/vue-stack@0.20.1
  - @fastkit/vue-transitions@0.5.1
  - @fastkit/vue-utils@0.18.1

## 1.4.0

### Minor Changes

- [`b824e71`](https://github.com/dadajam4/fastkit/commit/b824e7136b57649d7958e257c21e8704267380e6) Thanks [@dadajam4](https://github.com/dadajam4)! - Release due to package bundler change. No functional changes included.

- Release accompanying the plugboy bundler migration (tsup → tsdown).

  No API changes are intended for this package. The minor bump exists because the package is rebuilt with the new bundler (tsdown / rolldown), and is published together so any incidental output differences are versioned explicitly.

### Patch Changes

- [`25602cb`](https://github.com/dadajam4/fastkit/commit/25602cbe1493cbeb10456b8b0e7680983d9e2ed7) Thanks [@dadajam4](https://github.com/dadajam4)! - Update dependencies and apply the associated fixes.

- Updated dependencies [[`b824e71`](https://github.com/dadajam4/fastkit/commit/b824e7136b57649d7958e257c21e8704267380e6), [`25602cb`](https://github.com/dadajam4/fastkit/commit/25602cbe1493cbeb10456b8b0e7680983d9e2ed7)]:
  - @fastkit/vue-body-scroll-lock@0.5.0
  - @fastkit/vue-disabled-reason@0.3.0
  - @fastkit/vue-click-outside@0.5.0
  - @fastkit/color-scheme-gen@1.2.0
  - @fastkit/vue-color-scheme@0.18.0
  - @fastkit/vue-form-control@0.25.0
  - @fastkit/media-match-gen@1.2.0
  - @fastkit/vue-media-match@0.17.0
  - @fastkit/vue-transitions@0.5.0
  - @fastkit/vue-app-layout@0.19.0
  - @fastkit/color-scheme@2.2.0
  - @fastkit/vue-keyboard@0.5.0
  - @fastkit/vue-location@0.7.0
  - @fastkit/vue-scroller@0.18.0
  - @fastkit/media-match@2.2.0
  - @fastkit/tiny-logger@0.16.0
  - @fastkit/vue-loading@0.18.0
  - @fastkit/vue-action@0.6.0
  - @fastkit/vue-resize@0.5.0
  - @fastkit/icon-font@2.2.0
  - @fastkit/vue-stack@0.20.0
  - @fastkit/vue-utils@0.18.0
  - @fastkit/helpers@0.16.0
  - @fastkit/rules@0.16.0
  - @fastkit/dom@0.4.0
  - @fastkit/stylebase@0.14.0

## 1.4.0-next.1

### Patch Changes

- Update dependencies and apply the associated fixes.

- Updated dependencies []:
  - @fastkit/vue-body-scroll-lock@0.5.0-next.1
  - @fastkit/vue-disabled-reason@0.3.0-next.1
  - @fastkit/vue-click-outside@0.5.0-next.1
  - @fastkit/color-scheme-gen@1.2.0-next.1
  - @fastkit/vue-color-scheme@0.18.0-next.1
  - @fastkit/vue-form-control@0.25.0-next.1
  - @fastkit/media-match-gen@1.2.0-next.1
  - @fastkit/vue-media-match@0.17.0-next.1
  - @fastkit/vue-transitions@0.5.0-next.1
  - @fastkit/vue-app-layout@0.19.0-next.1
  - @fastkit/color-scheme@2.2.0-next.1
  - @fastkit/vue-keyboard@0.5.0-next.1
  - @fastkit/vue-location@0.7.0-next.1
  - @fastkit/vue-scroller@0.18.0-next.1
  - @fastkit/media-match@2.2.0-next.1
  - @fastkit/tiny-logger@0.16.0-next.1
  - @fastkit/vue-loading@0.18.0-next.1
  - @fastkit/vue-action@0.6.0-next.1
  - @fastkit/vue-resize@0.5.0-next.1
  - @fastkit/icon-font@2.2.0-next.1
  - @fastkit/vue-stack@0.20.0-next.1
  - @fastkit/vue-utils@0.18.0-next.1
  - @fastkit/helpers@0.16.0-next.1
  - @fastkit/rules@0.16.0-next.1
  - @fastkit/dom@0.4.0-next.1

## 1.4.0-next.0

### Minor Changes

- Release due to package bundler change. No functional changes included.

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-body-scroll-lock@0.5.0-next.0
  - @fastkit/vue-disabled-reason@0.3.0-next.0
  - @fastkit/vue-click-outside@0.5.0-next.0
  - @fastkit/color-scheme-gen@1.2.0-next.0
  - @fastkit/vue-color-scheme@0.18.0-next.0
  - @fastkit/vue-form-control@0.25.0-next.0
  - @fastkit/media-match-gen@1.2.0-next.0
  - @fastkit/vue-media-match@0.17.0-next.0
  - @fastkit/vue-transitions@0.5.0-next.0
  - @fastkit/vue-app-layout@0.19.0-next.0
  - @fastkit/color-scheme@3.0.0-next.0
  - @fastkit/vue-keyboard@0.5.0-next.0
  - @fastkit/vue-location@0.7.0-next.0
  - @fastkit/vue-scroller@0.18.0-next.0
  - @fastkit/media-match@3.0.0-next.0
  - @fastkit/tiny-logger@0.16.0-next.0
  - @fastkit/vue-loading@0.18.0-next.0
  - @fastkit/vue-action@0.6.0-next.0
  - @fastkit/vue-resize@0.5.0-next.0
  - @fastkit/icon-font@3.0.0-next.0
  - @fastkit/vue-stack@0.20.0-next.0
  - @fastkit/vue-utils@0.18.0-next.0
  - @fastkit/helpers@0.16.0-next.0
  - @fastkit/rules@0.16.0-next.0
  - @fastkit/dom@0.4.0-next.0

## 1.3.2

### Patch Changes

- Updated the styles of `VFileInput`.

- Updated dependencies []:
  - @fastkit/vue-form-control@0.24.3

## 1.3.1

### Patch Changes

- Updated the styles of `VFileInput`.

- Updated dependencies []:
  - @fastkit/vue-form-control@0.24.2

## 1.3.0

### Minor Changes

- Added the `VFileInput` component to handle [File](https://developer.mozilla.org/docs/Web/API/File) inputs.

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.24.0

## 1.2.0

### Minor Changes

- Updated native event types such as PointerEvent to align with changes in Vue 3.5.

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-click-outside@0.4.0
  - @fastkit/vue-form-control@0.23.0
  - @fastkit/vue-app-layout@0.18.0
  - @fastkit/vue-action@0.5.0
  - @fastkit/vue-stack@0.19.0
  - @fastkit/vue-body-scroll-lock@0.4.0
  - @fastkit/vue-disabled-reason@0.2.0
  - @fastkit/vue-media-match@0.16.0
  - @fastkit/vue-transitions@0.4.0
  - @fastkit/vue-keyboard@0.4.0
  - @fastkit/vue-location@0.6.0
  - @fastkit/vue-scroller@0.17.0
  - @fastkit/vue-loading@0.17.0
  - @fastkit/vue-resize@0.4.0
  - @fastkit/vue-utils@0.17.0
  - @fastkit/vue-color-scheme@0.16.1

## 1.1.1

### Patch Changes

- Improved the exported interface type of `VForm`.

- Updated dependencies []:
  - @fastkit/vue-form-control@0.22.1

## 1.1.0

### Minor Changes

- Updated major dependencies.

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-body-scroll-lock@0.3.0
  - @fastkit/vue-click-outside@0.3.0
  - @fastkit/color-scheme-gen@1.1.0
  - @fastkit/vue-color-scheme@0.16.0
  - @fastkit/vue-form-control@0.22.0
  - @fastkit/media-match-gen@1.1.0
  - @fastkit/vue-media-match@0.15.0
  - @fastkit/vue-transitions@0.3.0
  - @fastkit/vue-app-layout@0.17.0
  - @fastkit/vue-keyboard@0.3.0
  - @fastkit/vue-location@0.5.0
  - @fastkit/vue-scroller@0.16.0
  - @fastkit/vue-loading@0.16.0
  - @fastkit/vue-resize@0.3.0
  - @fastkit/vue-utils@0.16.0
  - @fastkit/vue-disabled-reason@0.1.0
  - @fastkit/vue-stack@0.18.0
  - @fastkit/vue-action@0.4.0
  - @fastkit/helpers@0.15.0
  - @fastkit/dom@0.3.0
  - @fastkit/rules@0.14.8
  - @fastkit/tiny-logger@0.15.0
  - @fastkit/color-scheme@2.1.0
  - @fastkit/icon-font@2.1.0
  - @fastkit/media-match@2.1.0

## 1.0.0

### Major Changes

- [#153](https://github.com/dadajam4/fastkit/pull/153) [`2a9ac68`](https://github.com/dadajam4/fastkit/commit/2a9ac68653d4335d761d958a4061098218faaa0e) Thanks [@nkenji09](https://github.com/nkenji09)! - Now supports Vite 7 series

### Patch Changes

- Updated dependencies [[`2a9ac68`](https://github.com/dadajam4/fastkit/commit/2a9ac68653d4335d761d958a4061098218faaa0e)]:
  - @fastkit/color-scheme-gen@1.0.0
  - @fastkit/media-match-gen@1.0.0

## 1.0.0-next.0

### Major Changes

- [#153](https://github.com/dadajam4/fastkit/pull/153) [`c650b4a`](https://github.com/dadajam4/fastkit/commit/c650b4a3813c891b5e21c6dd68cac981ac01d465) Thanks [@nkenji09](https://github.com/nkenji09)! - Now supports Vite 7 series

### Patch Changes

- Updated dependencies [[`c650b4a`](https://github.com/dadajam4/fastkit/commit/c650b4a3813c891b5e21c6dd68cac981ac01d465)]:
  - @fastkit/color-scheme-gen@1.0.0-next.0
  - @fastkit/media-match-gen@1.0.0-next.0

## 0.20.6

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-stack@0.17.4

## 0.20.5

### Patch Changes

- Added `VDisabledReason` component.

  This component allows you to display the reason why an interactive element (regardless of whether it is a built-in VUI component) is disabled when hovered or focused.

- Updated dependencies []:
  - @fastkit/vue-disabled-reason@0.0.1
  - @fastkit/vue-utils@0.15.13
  - @fastkit/vue-action@0.3.20
  - @fastkit/vue-app-layout@0.16.3
  - @fastkit/vue-body-scroll-lock@0.2.14
  - @fastkit/vue-click-outside@0.2.13
  - @fastkit/vue-color-scheme@0.15.16
  - @fastkit/vue-form-control@0.21.1
  - @fastkit/vue-loading@0.15.16
  - @fastkit/vue-location@0.4.3
  - @fastkit/vue-resize@0.2.13
  - @fastkit/vue-scroller@0.15.13
  - @fastkit/vue-stack@0.17.3
  - @fastkit/vue-transitions@0.2.14

## 0.20.4

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-stack@0.17.2

## 0.20.3

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-stack@0.17.1

## 0.20.2

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-stack@0.17.0

## 0.20.1

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-stack@0.16.20

## 0.20.0

### Minor Changes

- Updated dependencies [[`515ad05`](https://github.com/dadajam4/fastkit/commit/515ad05b1f541e372815d63ddad46fe1e113df49), [`e9b7145`](https://github.com/dadajam4/fastkit/commit/e9b7145967bda75592dac5bc8102207575a160f5)]:
  - @fastkit/vue-form-control@0.21.0

## 0.19.56

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.20.28
  - @fastkit/vue-utils@0.15.12
  - @fastkit/vue-action@0.3.19
  - @fastkit/vue-app-layout@0.16.2
  - @fastkit/vue-body-scroll-lock@0.2.13
  - @fastkit/vue-click-outside@0.2.12
  - @fastkit/vue-color-scheme@0.15.15
  - @fastkit/vue-loading@0.15.15
  - @fastkit/vue-location@0.4.2
  - @fastkit/vue-resize@0.2.12
  - @fastkit/vue-scroller@0.15.12
  - @fastkit/vue-stack@0.16.19
  - @fastkit/vue-transitions@0.2.13

## 0.19.55

### Patch Changes

- **Fixed**: Warning shown when slot functions were executed outside of their rendering scope.

- Updated dependencies []:
  - @fastkit/vue-action@0.3.18
  - @fastkit/vue-utils@0.15.11
  - @fastkit/vue-app-layout@0.16.1
  - @fastkit/vue-body-scroll-lock@0.2.12
  - @fastkit/vue-click-outside@0.2.11
  - @fastkit/vue-color-scheme@0.15.14
  - @fastkit/vue-form-control@0.20.27
  - @fastkit/vue-loading@0.15.14
  - @fastkit/vue-location@0.4.1
  - @fastkit/vue-resize@0.2.11
  - @fastkit/vue-scroller@0.15.11
  - @fastkit/vue-stack@0.16.18
  - @fastkit/vue-transitions@0.2.12

## 0.19.54

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-stack@0.16.17

## 0.19.53

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.20.26

## 0.19.52

### Patch Changes

- Updated dependencies [[`8b66410`](https://github.com/dadajam4/fastkit/commit/8b66410e3423016c76956f772b86426dec99a0e7)]:
  - @fastkit/vue-app-layout@0.16.0
  - @fastkit/vue-location@0.4.0

## 0.19.51

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.20.25

## 0.19.50

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-stack@0.16.16

## 0.19.49

### Patch Changes

- Added an option to automatically hide floating elements.

- Updated dependencies []:
  - @fastkit/vue-stack@0.16.15

## 0.19.48

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-stack@0.16.14
  - @fastkit/vue-utils@0.15.10
  - @fastkit/vue-action@0.3.17
  - @fastkit/vue-app-layout@0.15.11
  - @fastkit/vue-body-scroll-lock@0.2.11
  - @fastkit/vue-click-outside@0.2.10
  - @fastkit/vue-color-scheme@0.15.13
  - @fastkit/vue-form-control@0.20.24
  - @fastkit/vue-loading@0.15.13
  - @fastkit/vue-location@0.3.7
  - @fastkit/vue-resize@0.2.10
  - @fastkit/vue-scroller@0.15.10
  - @fastkit/vue-transitions@0.2.11

## 0.19.47

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.20.23

## 0.19.46

### Patch Changes

- Added an option to support datalist.

- Updated dependencies []:
  - @fastkit/vue-form-control@0.20.22

## 0.19.45

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-location@0.3.6

## 0.19.44

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-location@0.3.5

## 0.19.43

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-location@0.3.4

## 0.19.42

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-location@0.3.3

## 0.19.41

### Patch Changes

- Enabled reference to the state of queries during transitions.

- Updated dependencies []:
  - @fastkit/vue-location@0.3.2

## 0.19.40

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-location@0.3.1

## 0.19.39

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-location@0.3.0

## 0.19.38

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.20.21

## 0.19.37

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-stack@0.16.13

## 0.19.36

### Patch Changes

- Dependency updates only.

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.9
  - @fastkit/color-scheme-gen@0.14.13
  - @fastkit/vue-color-scheme@0.15.12
  - @fastkit/vue-app-layout@0.15.10
  - @fastkit/helpers@0.14.5
  - @fastkit/vue-action@0.3.16
  - @fastkit/vue-body-scroll-lock@0.2.10
  - @fastkit/vue-click-outside@0.2.9
  - @fastkit/vue-form-control@0.20.20
  - @fastkit/vue-loading@0.15.12
  - @fastkit/vue-location@0.2.9
  - @fastkit/vue-resize@0.2.9
  - @fastkit/vue-scroller@0.15.9
  - @fastkit/vue-stack@0.16.12
  - @fastkit/vue-transitions@0.2.10
  - @fastkit/media-match-gen@0.14.13
  - @fastkit/color-scheme@2.0.10
  - @fastkit/icon-font@2.0.7
  - @fastkit/media-match@2.0.7
  - @fastkit/dom@0.2.6
  - @fastkit/rules@0.14.7
  - @fastkit/tiny-logger@0.14.5
  - @fastkit/vue-media-match@0.14.10
  - @fastkit/vue-keyboard@0.2.5

## 0.19.35

### Patch Changes

- Updated dependencies.

- Updated dependencies []:
  - @fastkit/vue-color-scheme@0.15.11
  - @fastkit/vue-app-layout@0.15.9
  - @fastkit/color-scheme@2.0.9
  - @fastkit/vue-location@0.2.8
  - @fastkit/vue-loading@0.15.11
  - @fastkit/vue-action@0.3.15
  - @fastkit/vue-stack@0.16.11
  - @fastkit/vue-utils@0.15.8
  - @fastkit/color-scheme-gen@0.14.12
  - @fastkit/media-match-gen@0.14.12
  - @fastkit/vue-body-scroll-lock@0.2.9
  - @fastkit/vue-click-outside@0.2.8
  - @fastkit/vue-form-control@0.20.19
  - @fastkit/vue-resize@0.2.8
  - @fastkit/vue-scroller@0.15.8
  - @fastkit/vue-transitions@0.2.9
  - @fastkit/icon-font@2.0.6
  - @fastkit/media-match@2.0.6
  - @fastkit/vue-media-match@0.14.9

## 0.19.34

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-color-scheme@0.15.10
  - @fastkit/vue-loading@0.15.10
  - @fastkit/color-scheme-gen@0.14.11
  - @fastkit/media-match-gen@0.14.11
  - @fastkit/color-scheme@2.0.8
  - @fastkit/icon-font@2.0.5
  - @fastkit/media-match@2.0.5
  - @fastkit/vue-media-match@0.14.8

## 0.19.33

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-stack@0.16.10

## 0.19.32

### Patch Changes

- Updated dependencies only.

- Updated dependencies []:
  - @fastkit/color-scheme-gen@0.14.10
  - @fastkit/vue-color-scheme@0.15.9
  - @fastkit/vue-form-control@0.20.18
  - @fastkit/vue-app-layout@0.15.8
  - @fastkit/vue-location@0.2.7
  - @fastkit/vue-loading@0.15.9
  - @fastkit/vue-action@0.3.14
  - @fastkit/vue-stack@0.16.9
  - @fastkit/vue-utils@0.15.7
  - @fastkit/vue-body-scroll-lock@0.2.8
  - @fastkit/vue-click-outside@0.2.7
  - @fastkit/vue-resize@0.2.7
  - @fastkit/vue-scroller@0.15.7
  - @fastkit/vue-transitions@0.2.8
  - @fastkit/color-scheme@2.0.7
  - @fastkit/icon-font@2.0.4
  - @fastkit/media-match@2.0.4
  - @fastkit/media-match-gen@0.14.10
  - @fastkit/vue-media-match@0.14.7

## 0.19.31

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.20.17

## 0.19.30

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-action@0.3.13

## 0.19.29

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.6
  - @fastkit/vue-action@0.3.12
  - @fastkit/vue-app-layout@0.15.7
  - @fastkit/vue-body-scroll-lock@0.2.7
  - @fastkit/vue-click-outside@0.2.6
  - @fastkit/vue-color-scheme@0.15.8
  - @fastkit/vue-form-control@0.20.16
  - @fastkit/vue-loading@0.15.8
  - @fastkit/vue-location@0.2.6
  - @fastkit/vue-resize@0.2.6
  - @fastkit/vue-scroller@0.15.6
  - @fastkit/vue-stack@0.16.8
  - @fastkit/vue-transitions@0.2.7

## 0.19.28

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.14.4
  - @fastkit/dom@0.2.5
  - @fastkit/rules@0.14.6
  - @fastkit/tiny-logger@0.14.4
  - @fastkit/vue-app-layout@0.15.6
  - @fastkit/vue-body-scroll-lock@0.2.6
  - @fastkit/vue-form-control@0.20.15
  - @fastkit/vue-loading@0.15.7
  - @fastkit/vue-media-match@0.14.6
  - @fastkit/vue-resize@0.2.5
  - @fastkit/vue-stack@0.16.7
  - @fastkit/vue-transitions@0.2.6
  - @fastkit/vue-utils@0.15.5
  - @fastkit/vue-keyboard@0.2.4
  - @fastkit/vue-scroller@0.15.5
  - @fastkit/color-scheme@2.0.6
  - @fastkit/color-scheme-gen@0.14.9
  - @fastkit/media-match-gen@0.14.9
  - @fastkit/vue-color-scheme@0.15.7
  - @fastkit/vue-action@0.3.11
  - @fastkit/vue-click-outside@0.2.5
  - @fastkit/vue-location@0.2.5

## 0.19.27

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-action@0.3.10

## 0.19.26

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-action@0.3.9

## 0.19.25

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-action@0.3.8

## 0.19.24

### Patch Changes

- Updated dependencies [[`d7101e2`](https://github.com/dadajam4/fastkit/commit/d7101e2a5724f8f578c253c4f98de715b0949825)]:
  - @fastkit/vue-action@0.3.7

## 0.19.23

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-action@0.3.6

## 0.19.22

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-stack@0.16.6

## 0.19.21

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.20.14

## 0.19.20

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.20.13

## 0.19.19

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.20.12

## 0.19.18

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.20.11

## 0.19.17

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-action@0.3.5

## 0.19.16

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.20.10

## 0.19.15

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.14.3
  - @fastkit/dom@0.2.4
  - @fastkit/rules@0.14.5
  - @fastkit/tiny-logger@0.14.3
  - @fastkit/vue-app-layout@0.15.5
  - @fastkit/vue-body-scroll-lock@0.2.5
  - @fastkit/vue-form-control@0.20.9
  - @fastkit/vue-loading@0.15.6
  - @fastkit/vue-media-match@0.14.5
  - @fastkit/vue-resize@0.2.4
  - @fastkit/vue-stack@0.16.5
  - @fastkit/vue-transitions@0.2.5
  - @fastkit/vue-utils@0.15.4
  - @fastkit/vue-keyboard@0.2.3
  - @fastkit/vue-scroller@0.15.4
  - @fastkit/color-scheme@2.0.5
  - @fastkit/color-scheme-gen@0.14.8
  - @fastkit/media-match-gen@0.14.8
  - @fastkit/vue-color-scheme@0.15.6
  - @fastkit/vue-action@0.3.4
  - @fastkit/vue-click-outside@0.2.4
  - @fastkit/vue-location@0.2.4

## 0.19.14

### Patch Changes

- Updated dependencies []:
  - @fastkit/rules@0.14.4
  - @fastkit/vue-form-control@0.20.8

## 0.19.13

### Patch Changes

- Updated dependencies []:
  - @fastkit/rules@0.14.3
  - @fastkit/vue-form-control@0.20.7

## 0.19.12

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.14.2
  - @fastkit/dom@0.2.3
  - @fastkit/rules@0.14.2
  - @fastkit/tiny-logger@0.14.2
  - @fastkit/vue-app-layout@0.15.4
  - @fastkit/vue-body-scroll-lock@0.2.4
  - @fastkit/vue-form-control@0.20.6
  - @fastkit/vue-loading@0.15.5
  - @fastkit/vue-media-match@0.14.4
  - @fastkit/vue-resize@0.2.3
  - @fastkit/vue-stack@0.16.4
  - @fastkit/vue-transitions@0.2.4
  - @fastkit/vue-utils@0.15.3
  - @fastkit/vue-keyboard@0.2.2
  - @fastkit/vue-scroller@0.15.3
  - @fastkit/color-scheme@2.0.4
  - @fastkit/color-scheme-gen@0.14.7
  - @fastkit/media-match-gen@0.14.7
  - @fastkit/vue-color-scheme@0.15.5
  - @fastkit/vue-action@0.3.3
  - @fastkit/vue-click-outside@0.2.3
  - @fastkit/vue-location@0.2.3

## 0.19.11

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.2
  - @fastkit/vue-action@0.3.2
  - @fastkit/vue-app-layout@0.15.3
  - @fastkit/vue-body-scroll-lock@0.2.3
  - @fastkit/vue-click-outside@0.2.2
  - @fastkit/vue-color-scheme@0.15.4
  - @fastkit/vue-form-control@0.20.5
  - @fastkit/vue-loading@0.15.4
  - @fastkit/vue-location@0.2.2
  - @fastkit/vue-resize@0.2.2
  - @fastkit/vue-scroller@0.15.2
  - @fastkit/vue-stack@0.16.3
  - @fastkit/vue-transitions@0.2.3

## 0.19.10

### Patch Changes

- When scrolling within the Form element, scrolling to elements with set scrollMargin now utilizes native scrolling. While there are currently no form components that support this feature, it is planned to be gradually addressed in future updates.

- Updated dependencies []:
  - @fastkit/vue-form-control@0.20.4

## 0.19.9

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme@2.0.3
  - @fastkit/icon-font@2.0.3
  - @fastkit/media-match@2.0.3
  - @fastkit/color-scheme-gen@0.14.6
  - @fastkit/vue-color-scheme@0.15.3
  - @fastkit/vue-loading@0.15.3
  - @fastkit/media-match-gen@0.14.6
  - @fastkit/vue-media-match@0.14.3

## 0.19.8

### Patch Changes

- Updated major dependencies.

- Updated dependencies []:
  - @fastkit/vue-form-control@0.20.3
  - @fastkit/color-scheme-gen@0.14.5
  - @fastkit/media-match-gen@0.14.5
  - @fastkit/color-scheme@2.0.2
  - @fastkit/icon-font@2.0.2
  - @fastkit/media-match@2.0.2
  - @fastkit/vue-color-scheme@0.15.2
  - @fastkit/vue-loading@0.15.2
  - @fastkit/vue-media-match@0.14.2

## 0.19.7

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme-gen@0.14.4
  - @fastkit/media-match-gen@0.14.4

## 0.19.6

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme-gen@0.14.3
  - @fastkit/media-match-gen@0.14.3

## 0.19.5

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme-gen@0.14.2
  - @fastkit/media-match-gen@0.14.2

## 0.19.4

### Patch Changes

- Updated dependencies []:
  - @fastkit/dom@0.2.2
  - @fastkit/vue-form-control@0.20.2
  - @fastkit/vue-body-scroll-lock@0.2.2
  - @fastkit/vue-stack@0.16.2
  - @fastkit/vue-transitions@0.2.2
  - @fastkit/vue-app-layout@0.15.2

## 0.19.3

### Patch Changes

- Implemented a temporary solution to address edge cases where VIcon was not displaying correctly in Vue 3.4.

## 0.19.2

### Patch Changes

- Fixed an issue where the hover interaction for the VCard component was not displaying.

## 0.19.1

### Patch Changes

- Reverted the removal of the `main` field that was introduced in the previous release and restored support for the old `moduleResolution`.

- Updated dependencies []:
  - @fastkit/vue-body-scroll-lock@0.2.1
  - @fastkit/vue-click-outside@0.2.1
  - @fastkit/color-scheme-gen@0.14.1
  - @fastkit/vue-color-scheme@0.15.1
  - @fastkit/vue-form-control@0.20.1
  - @fastkit/media-match-gen@0.14.1
  - @fastkit/vue-media-match@0.14.1
  - @fastkit/vue-transitions@0.2.1
  - @fastkit/vue-app-layout@0.15.1
  - @fastkit/color-scheme@2.0.1
  - @fastkit/vue-keyboard@0.2.1
  - @fastkit/vue-location@0.2.1
  - @fastkit/vue-scroller@0.15.1
  - @fastkit/media-match@2.0.1
  - @fastkit/tiny-logger@0.14.1
  - @fastkit/vue-loading@0.15.1
  - @fastkit/vue-action@0.3.1
  - @fastkit/vue-resize@0.2.1
  - @fastkit/icon-font@2.0.1
  - @fastkit/vue-stack@0.16.1
  - @fastkit/vue-utils@0.15.1
  - @fastkit/helpers@0.14.1
  - @fastkit/rules@0.14.1
  - @fastkit/dom@0.2.1

## 0.19.0

### Minor Changes

- This release includes no functional changes, but it contains the following important updates:
  - Now adheres to ES Modules and the latest TypeScript standards, and the output for the `main` field and `typesVersions` is no longer generated.

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-body-scroll-lock@0.2.0
  - @fastkit/vue-click-outside@0.2.0
  - @fastkit/color-scheme-gen@0.14.0
  - @fastkit/vue-color-scheme@0.15.0
  - @fastkit/vue-form-control@0.20.0
  - @fastkit/media-match-gen@0.14.0
  - @fastkit/vue-media-match@0.14.0
  - @fastkit/vue-transitions@0.2.0
  - @fastkit/vue-app-layout@0.15.0
  - @fastkit/color-scheme@2.0.0
  - @fastkit/vue-keyboard@0.2.0
  - @fastkit/vue-location@0.2.0
  - @fastkit/vue-scroller@0.15.0
  - @fastkit/media-match@2.0.0
  - @fastkit/tiny-logger@0.14.0
  - @fastkit/vue-loading@0.15.0
  - @fastkit/vue-action@0.3.0
  - @fastkit/vue-resize@0.2.0
  - @fastkit/icon-font@2.0.0
  - @fastkit/vue-stack@0.16.0
  - @fastkit/vue-utils@0.15.0
  - @fastkit/helpers@0.14.0
  - @fastkit/rules@0.14.0
  - @fastkit/dom@0.2.0

## 0.18.34

### Patch Changes

- Fixed an issue where the hover effect for actionable elements was not displaying in certain components.

- Updated dependencies []:
  - @fastkit/vue-action@0.2.22

## 0.18.33

### Patch Changes

- Fixed an issue where the hover effect for clickable elements was not displaying.

## 0.18.32

### Patch Changes

- Refactored internal implementation due to a review of ESLint rules, with no changes to the specifications.

- Updated dependencies []:
  - @fastkit/vue-body-scroll-lock@0.1.19
  - @fastkit/vue-click-outside@0.1.20
  - @fastkit/color-scheme-gen@0.13.15
  - @fastkit/vue-color-scheme@0.14.19
  - @fastkit/vue-form-control@0.19.19
  - @fastkit/media-match-gen@0.13.15
  - @fastkit/vue-media-match@0.13.15
  - @fastkit/vue-app-layout@0.14.22
  - @fastkit/color-scheme@1.0.15
  - @fastkit/vue-location@0.1.26
  - @fastkit/vue-scroller@0.14.21
  - @fastkit/media-match@1.0.10
  - @fastkit/vue-loading@0.14.20
  - @fastkit/vue-action@0.2.21
  - @fastkit/vue-resize@0.1.19
  - @fastkit/icon-font@1.0.10
  - @fastkit/vue-stack@0.15.53
  - @fastkit/vue-utils@0.14.17
  - @fastkit/helpers@0.13.8
  - @fastkit/rules@0.13.10
  - @fastkit/dom@0.1.8
  - @fastkit/vue-transitions@0.1.23
  - @fastkit/vue-keyboard@0.1.8
  - @fastkit/tiny-logger@0.13.8

## 0.18.31

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-stack@0.15.52

## 0.18.30

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-stack@0.15.51

## 0.18.29

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-stack@0.15.50

## 0.18.28

### Patch Changes

- Added the `resolveHandler` option for performing custom validation and asynchronous processing in the stack's resolve process, along with the `guardInProgress` getter to determine if asynchronous processing is in progress.

  Additionally, fixed an issue where the stack was hidden even on failed navigation when `closeOnNavigation` was set to `true`.

- Updated dependencies []:
  - @fastkit/vue-stack@0.15.49

## 0.18.27

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-action@0.2.20

## 0.18.26

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.16
  - @fastkit/vue-action@0.2.19
  - @fastkit/vue-app-layout@0.14.21
  - @fastkit/vue-body-scroll-lock@0.1.18
  - @fastkit/vue-click-outside@0.1.19
  - @fastkit/vue-color-scheme@0.14.18
  - @fastkit/vue-form-control@0.19.18
  - @fastkit/vue-loading@0.14.19
  - @fastkit/vue-location@0.1.25
  - @fastkit/vue-resize@0.1.18
  - @fastkit/vue-scroller@0.14.20
  - @fastkit/vue-stack@0.15.48
  - @fastkit/vue-transitions@0.1.22

## 0.18.25

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-stack@0.15.47

## 0.18.24

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-stack@0.15.46

## 0.18.23

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-stack@0.15.45

## 0.18.22

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.15
  - @fastkit/vue-action@0.2.18
  - @fastkit/vue-app-layout@0.14.20
  - @fastkit/vue-body-scroll-lock@0.1.17
  - @fastkit/vue-click-outside@0.1.18
  - @fastkit/vue-color-scheme@0.14.17
  - @fastkit/vue-form-control@0.19.17
  - @fastkit/vue-loading@0.14.18
  - @fastkit/vue-location@0.1.24
  - @fastkit/vue-resize@0.1.17
  - @fastkit/vue-scroller@0.14.19
  - @fastkit/vue-stack@0.15.44
  - @fastkit/vue-transitions@0.1.21

## 0.18.21

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.19.16

## 0.18.20

### Patch Changes

- Updated dependencies []:
  - @fastkit/rules@0.13.9
  - @fastkit/vue-form-control@0.19.15

## 0.18.19

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.19.14

## 0.18.18

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.19.13

## 0.18.17

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.19.12

## 0.18.16

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.19.11

## 0.18.15

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.19.10

## 0.18.14

### Patch Changes

- Updated dependencies [[`a7dc035b`](https://github.com/dadajam4/fastkit/commit/a7dc035b699840483d728f5ae9e0a797db06cb64)]:
  - @fastkit/vue-form-control@0.19.9

## 0.18.13

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.19.8

## 0.18.12

### Patch Changes

- Removed unnecessary computed instances from the internal implementation of `vue-form-control`, improving performance.

- Updated dependencies []:
  - @fastkit/vue-form-control@0.19.7

## 0.18.11

### Patch Changes

- Added `FormSetControl` for associating multiple form nodes to collect state collectively.

- Updated dependencies []:
  - @fastkit/vue-form-control@0.19.6

## 0.18.10

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.19.5

## 0.18.9

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.19.4

## 0.18.8

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.19.3

## 0.18.7

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-transitions@0.1.20
  - @fastkit/vue-stack@0.15.43

## 0.18.6

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-transitions@0.1.19
  - @fastkit/vue-stack@0.15.42

## 0.18.5

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-transitions@0.1.18
  - @fastkit/vue-stack@0.15.41

## 0.18.4

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.14
  - @fastkit/vue-action@0.2.17
  - @fastkit/vue-app-layout@0.14.19
  - @fastkit/vue-body-scroll-lock@0.1.16
  - @fastkit/vue-click-outside@0.1.17
  - @fastkit/vue-color-scheme@0.14.16
  - @fastkit/vue-form-control@0.19.2
  - @fastkit/vue-loading@0.14.17
  - @fastkit/vue-location@0.1.23
  - @fastkit/vue-resize@0.1.16
  - @fastkit/vue-scroller@0.14.18
  - @fastkit/vue-stack@0.15.40
  - @fastkit/vue-transitions@0.1.17

## 0.18.3

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.13
  - @fastkit/vue-action@0.2.16
  - @fastkit/vue-app-layout@0.14.18
  - @fastkit/vue-body-scroll-lock@0.1.15
  - @fastkit/vue-click-outside@0.1.16
  - @fastkit/vue-color-scheme@0.14.15
  - @fastkit/vue-form-control@0.19.1
  - @fastkit/vue-loading@0.14.16
  - @fastkit/vue-location@0.1.22
  - @fastkit/vue-resize@0.1.15
  - @fastkit/vue-scroller@0.14.17
  - @fastkit/vue-stack@0.15.39
  - @fastkit/vue-transitions@0.1.16

## 0.18.2

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-stack@0.15.38

## 0.18.1

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-stack@0.15.37

## 0.18.0

### Minor Changes

- Changed the name representation from `FormControl` to `FormNodeWrapper`. This release includes breaking changes.

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.19.0

## 0.17.0

### Minor Changes

- Added `Node` representation to types prone to collisions in the application, introducing breaking changes in this release.
  - DateInputControlPropsOptions → DateInputNodeControlPropsOptions
  - createDateInputProps → createDateInputNodeProps
  - createDateInputEmits → createDateInputNodeEmits
  - createDateInputSettings → createDateInputNodeSettings
  - DateInputControlOptions → DateInputNodeControlOptions
  - DateInputProps → DateInputNodeProps
  - DateInputContext → DateInputNodeControl
  - useDateInputControl → useDateInputNodeControl
  - createNumberInputProps → createNumberInputNodeProps
  - NumberInputProps → NumberInputNodeProps
  - createNumberInputEmits → createNumberInputNodeEmits
  - createNumberInputSettings → createNumberInputNodeSettings
  - createTextareaProps → createTextareaNodeProps
  - TextareaProps → TextareaNodeProps
  - createTextareaEmits → createTextareaNodeEmits
  - createTextareaSettings → createTextareaNodeSettings
  - TextareaEmitOptions → TextareaNodeEmitOptions
  - TextareaContext → TextareaNodeContext
  - TextareaControlOptions → TextareaNodeControlOptions
  - TextareaControl → TextareaNodeControl
  - useTextareaControl → useTextareaNodeControl
  - createTextInputProps → createTextInputNodeProps
  - TextInputProps → TextInputNodeProps
  - createTextInputEmits → createTextInputNodeEmits
  - TextInputEmits → TextInputNodeEmits
  - createTextInputSettings → createTextInputNodeSettings
  - TextInputEmitOptions → TextInputNodeEmitOptions
  - TextInputContext → TextInputNodeContext
  - TextInputControlOptions → TextInputNodeControlOptions
  - TextInputControl → TextInputNodeControl
  - useTextInputControl → useTextInputNodeControl

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.18.0

## 0.16.85

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.17.4

## 0.16.84

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.17.3

## 0.16.83

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.17.2

## 0.16.82

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.17.1

## 0.16.81

### Patch Changes

- Upgraded `vue-form-control` for improved performance.

- Updated dependencies []:
  - @fastkit/helpers@0.13.7
  - @fastkit/rules@0.13.8
  - @fastkit/vue-form-control@0.17.0
  - @fastkit/dom@0.1.7
  - @fastkit/tiny-logger@0.13.7
  - @fastkit/vue-app-layout@0.14.17
  - @fastkit/vue-body-scroll-lock@0.1.14
  - @fastkit/vue-loading@0.14.15
  - @fastkit/vue-media-match@0.13.14
  - @fastkit/vue-resize@0.1.14
  - @fastkit/vue-stack@0.15.36
  - @fastkit/vue-transitions@0.1.15
  - @fastkit/vue-utils@0.14.12
  - @fastkit/vue-scroller@0.14.16
  - @fastkit/vue-keyboard@0.1.7
  - @fastkit/color-scheme@1.0.14
  - @fastkit/color-scheme-gen@0.13.14
  - @fastkit/media-match-gen@0.13.14
  - @fastkit/vue-color-scheme@0.14.14
  - @fastkit/vue-action@0.2.15
  - @fastkit/vue-click-outside@0.1.15
  - @fastkit/vue-location@0.1.21

## 0.16.80

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.16.0

## 0.16.79

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.15.45
  - @fastkit/helpers@0.13.6
  - @fastkit/dom@0.1.6
  - @fastkit/rules@0.13.7
  - @fastkit/tiny-logger@0.13.6
  - @fastkit/vue-app-layout@0.14.16
  - @fastkit/vue-body-scroll-lock@0.1.13
  - @fastkit/vue-loading@0.14.14
  - @fastkit/vue-media-match@0.13.13
  - @fastkit/vue-resize@0.1.13
  - @fastkit/vue-stack@0.15.35
  - @fastkit/vue-transitions@0.1.14
  - @fastkit/vue-utils@0.14.11
  - @fastkit/vue-keyboard@0.1.6
  - @fastkit/vue-scroller@0.14.15
  - @fastkit/color-scheme@1.0.13
  - @fastkit/color-scheme-gen@0.13.13
  - @fastkit/media-match-gen@0.13.13
  - @fastkit/vue-color-scheme@0.14.13
  - @fastkit/vue-action@0.2.14
  - @fastkit/vue-click-outside@0.1.14
  - @fastkit/vue-location@0.1.20

## 0.16.78

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.15.44

## 0.16.77

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.15.43

## 0.16.76

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.15.42

## 0.16.75

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-stack@0.15.34

## 0.16.74

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-stack@0.15.33

## 0.16.73

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-stack@0.15.32

## 0.16.72

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.15.41

## 0.16.71

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-stack@0.15.31

## 0.16.70

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-stack@0.15.30

## 0.16.69

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-stack@0.15.29

## 0.16.68

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-stack@0.15.28

## 0.16.67

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-location@0.1.19

## 0.16.66

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-stack@0.15.27

## 0.16.65

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-stack@0.15.26

## 0.16.64

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-stack@0.15.25

## 0.16.63

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.15.40

## 0.16.62

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.15.39

## 0.16.61

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.15.38

## 0.16.60

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.15.37

## 0.16.59

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.15.36

## 0.16.58

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.15.35

## 0.16.57

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.15.34

## 0.16.56

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-action@0.2.13

## 0.16.55

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-location@0.1.18

## 0.16.54

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.15.33

## 0.16.53

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.15.32

## 0.16.52

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.15.31

## 0.16.51

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-location@0.1.17

## 0.16.50

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-location@0.1.16

## 0.16.49

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-location@0.1.15

## 0.16.48

### Patch Changes

- Updated dependencies [[`2018742`](https://github.com/dadajam4/fastkit/commit/2018742147de0e5fc94c1d83754abe27fed895b3)]:
  - @fastkit/vue-location@0.1.14

## 0.16.47

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-location@0.1.13

## 0.16.46

### Patch Changes

- Fixed typo in IF method.

  `calicurateViewHeight` to `calculateViewHeight`

- Updated dependencies []:
  - @fastkit/vue-app-layout@0.14.15

## 0.16.45

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.13.5
  - @fastkit/dom@0.1.5
  - @fastkit/rules@0.13.6
  - @fastkit/tiny-logger@0.13.5
  - @fastkit/vue-app-layout@0.14.14
  - @fastkit/vue-body-scroll-lock@0.1.12
  - @fastkit/vue-form-control@0.15.30
  - @fastkit/vue-loading@0.14.13
  - @fastkit/vue-media-match@0.13.12
  - @fastkit/vue-resize@0.1.12
  - @fastkit/vue-stack@0.15.24
  - @fastkit/vue-transitions@0.1.13
  - @fastkit/vue-utils@0.14.10
  - @fastkit/vue-keyboard@0.1.5
  - @fastkit/vue-scroller@0.14.14
  - @fastkit/color-scheme@1.0.12
  - @fastkit/color-scheme-gen@0.13.12
  - @fastkit/media-match-gen@0.13.12
  - @fastkit/vue-color-scheme@0.14.12
  - @fastkit/vue-action@0.2.12
  - @fastkit/vue-click-outside@0.1.13
  - @fastkit/vue-location@0.1.12

## 0.16.44

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.13.4
  - @fastkit/dom@0.1.4
  - @fastkit/rules@0.13.5
  - @fastkit/tiny-logger@0.13.4
  - @fastkit/vue-app-layout@0.14.13
  - @fastkit/vue-body-scroll-lock@0.1.11
  - @fastkit/vue-form-control@0.15.29
  - @fastkit/vue-loading@0.14.12
  - @fastkit/vue-media-match@0.13.11
  - @fastkit/vue-resize@0.1.11
  - @fastkit/vue-stack@0.15.23
  - @fastkit/vue-transitions@0.1.12
  - @fastkit/vue-utils@0.14.9
  - @fastkit/vue-keyboard@0.1.4
  - @fastkit/vue-scroller@0.14.13
  - @fastkit/color-scheme@1.0.11
  - @fastkit/color-scheme-gen@0.13.11
  - @fastkit/media-match-gen@0.13.11
  - @fastkit/vue-color-scheme@0.14.11
  - @fastkit/vue-action@0.2.11
  - @fastkit/vue-click-outside@0.1.12
  - @fastkit/vue-location@0.1.11

## 0.16.43

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.8
  - @fastkit/vue-action@0.2.10
  - @fastkit/vue-app-layout@0.14.12
  - @fastkit/vue-body-scroll-lock@0.1.10
  - @fastkit/vue-click-outside@0.1.11
  - @fastkit/vue-color-scheme@0.14.10
  - @fastkit/vue-form-control@0.15.28
  - @fastkit/vue-loading@0.14.11
  - @fastkit/vue-location@0.1.10
  - @fastkit/vue-resize@0.1.10
  - @fastkit/vue-scroller@0.14.12
  - @fastkit/vue-stack@0.15.22
  - @fastkit/vue-transitions@0.1.11

## 0.16.42

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.7
  - @fastkit/vue-action@0.2.9
  - @fastkit/vue-app-layout@0.14.11
  - @fastkit/vue-body-scroll-lock@0.1.9
  - @fastkit/vue-click-outside@0.1.10
  - @fastkit/vue-color-scheme@0.14.9
  - @fastkit/vue-form-control@0.15.27
  - @fastkit/vue-loading@0.14.10
  - @fastkit/vue-location@0.1.9
  - @fastkit/vue-resize@0.1.9
  - @fastkit/vue-scroller@0.14.11
  - @fastkit/vue-stack@0.15.21
  - @fastkit/vue-transitions@0.1.10

## 0.16.41

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-scroller@0.14.10
  - @fastkit/vue-app-layout@0.14.10

## 0.16.40

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-scroller@0.14.9
  - @fastkit/vue-app-layout@0.14.9

## 0.16.39

### Patch Changes

- Various Typo corrections were made.

- Updated dependencies []:
  - @fastkit/vue-app-layout@0.14.8
  - @fastkit/vue-scroller@0.14.8

## 0.16.38

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.6
  - @fastkit/vue-action@0.2.8
  - @fastkit/vue-app-layout@0.14.7
  - @fastkit/vue-body-scroll-lock@0.1.8
  - @fastkit/vue-click-outside@0.1.9
  - @fastkit/vue-color-scheme@0.14.8
  - @fastkit/vue-form-control@0.15.26
  - @fastkit/vue-loading@0.14.9
  - @fastkit/vue-location@0.1.8
  - @fastkit/vue-resize@0.1.8
  - @fastkit/vue-scroller@0.14.7
  - @fastkit/vue-stack@0.15.20
  - @fastkit/vue-transitions@0.1.9

## 0.16.37

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-click-outside@0.1.8
  - @fastkit/vue-stack@0.15.19

## 0.16.36

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.15.25

## 0.16.35

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.15.24

## 0.16.34

### Patch Changes

- [#138](https://github.com/dadajam4/fastkit/pull/138) [`811800c`](https://github.com/dadajam4/fastkit/commit/811800c8aec5dc1236a887e35aa846560b8c40f7) Thanks [@dadajam4](https://github.com/dadajam4)! - Response to changes made to `vue-action`.

- Updated dependencies [[`811800c`](https://github.com/dadajam4/fastkit/commit/811800c8aec5dc1236a887e35aa846560b8c40f7), [`811800c`](https://github.com/dadajam4/fastkit/commit/811800c8aec5dc1236a887e35aa846560b8c40f7)]:
  - @fastkit/vue-action@0.2.7
  - @fastkit/vue-utils@0.14.5
  - @fastkit/vue-app-layout@0.14.6
  - @fastkit/vue-body-scroll-lock@0.1.7
  - @fastkit/vue-click-outside@0.1.7
  - @fastkit/vue-color-scheme@0.14.7
  - @fastkit/vue-form-control@0.15.23
  - @fastkit/vue-loading@0.14.8
  - @fastkit/vue-location@0.1.7
  - @fastkit/vue-resize@0.1.7
  - @fastkit/vue-scroller@0.14.6
  - @fastkit/vue-stack@0.15.18
  - @fastkit/vue-transitions@0.1.8

## 0.16.33

### Patch Changes

- Updated dependencies [[`a883849`](https://github.com/dadajam4/fastkit/commit/a8838498f34aa4c018f07def8ab2a2c1cbc055cd)]:
  - @fastkit/vue-form-control@0.15.22

## 0.16.32

### Patch Changes

- Updated dependencies [[`40798ae`](https://github.com/dadajam4/fastkit/commit/40798ae0c15bebce59b287c671e8e14f59a8c683)]:
  - @fastkit/vue-form-control@0.15.21

## 0.16.31

### Patch Changes

- Updated dependencies [[`25885d2`](https://github.com/dadajam4/fastkit/commit/25885d2139c445478ce9aa7ff03539398f28cd55)]:
  - @fastkit/vue-utils@0.14.4
  - @fastkit/vue-action@0.2.6
  - @fastkit/vue-app-layout@0.14.5
  - @fastkit/vue-body-scroll-lock@0.1.6
  - @fastkit/vue-click-outside@0.1.6
  - @fastkit/vue-color-scheme@0.14.6
  - @fastkit/vue-form-control@0.15.20
  - @fastkit/vue-loading@0.14.7
  - @fastkit/vue-location@0.1.6
  - @fastkit/vue-resize@0.1.6
  - @fastkit/vue-scroller@0.14.5
  - @fastkit/vue-stack@0.15.17
  - @fastkit/vue-transitions@0.1.7

## 0.16.30

### Patch Changes

- Updated dependencies [[`a0afe06`](https://github.com/dadajam4/fastkit/commit/a0afe06f699d9208cb41b52c828d756ef5c53d2d)]:
  - @fastkit/vue-form-control@0.15.19

## 0.16.29

### Patch Changes

- [#122](https://github.com/dadajam4/fastkit/pull/122) [`d0c96fa`](https://github.com/dadajam4/fastkit/commit/d0c96faf96b6c91bcb8bc0b1ca9d22fc8ede303e) Thanks [@dadajam4](https://github.com/dadajam4)! - Update major and non-major packages

- Updated dependencies [[`d0c96fa`](https://github.com/dadajam4/fastkit/commit/d0c96faf96b6c91bcb8bc0b1ca9d22fc8ede303e)]:
  - @fastkit/color-scheme-gen@0.13.10
  - @fastkit/vue-color-scheme@0.14.5
  - @fastkit/vue-form-control@0.15.18
  - @fastkit/vue-stack@0.15.16
  - @fastkit/helpers@0.13.3
  - @fastkit/color-scheme@1.0.10
  - @fastkit/dom@0.1.3
  - @fastkit/icon-font@1.0.9
  - @fastkit/media-match@1.0.9
  - @fastkit/media-match-gen@0.13.10
  - @fastkit/rules@0.13.4
  - @fastkit/stylebase@0.13.1
  - @fastkit/tiny-logger@0.13.3
  - @fastkit/vue-action@0.2.5
  - @fastkit/vue-app-layout@0.14.4
  - @fastkit/vue-body-scroll-lock@0.1.5
  - @fastkit/vue-click-outside@0.1.5
  - @fastkit/vue-keyboard@0.1.3
  - @fastkit/vue-loading@0.14.6
  - @fastkit/vue-location@0.1.5
  - @fastkit/vue-media-match@0.13.10
  - @fastkit/vue-resize@0.1.5
  - @fastkit/vue-scroller@0.14.4
  - @fastkit/vue-transitions@0.1.6
  - @fastkit/vue-utils@0.14.3

## 0.16.28

### Patch Changes

- [#120](https://github.com/dadajam4/fastkit/pull/120) [`5b881b9`](https://github.com/dadajam4/fastkit/commit/5b881b94ce1852c12cc3c8f6954564d5235cba4d) Thanks [@dadajam4](https://github.com/dadajam4)! - JSDocs were added and no-console lint improvements were made.

- Updated dependencies [[`5b881b9`](https://github.com/dadajam4/fastkit/commit/5b881b94ce1852c12cc3c8f6954564d5235cba4d)]:
  - @fastkit/vue-form-control@0.15.17
  - @fastkit/tiny-logger@0.13.2
  - @fastkit/helpers@0.13.2
  - @fastkit/dom@0.1.2
  - @fastkit/color-scheme@1.0.9
  - @fastkit/color-scheme-gen@0.13.9
  - @fastkit/media-match-gen@0.13.9
  - @fastkit/rules@0.13.3
  - @fastkit/vue-app-layout@0.14.3
  - @fastkit/vue-color-scheme@0.14.4
  - @fastkit/vue-loading@0.14.5
  - @fastkit/vue-scroller@0.14.3
  - @fastkit/vue-stack@0.15.15
  - @fastkit/vue-body-scroll-lock@0.1.4
  - @fastkit/vue-media-match@0.13.9
  - @fastkit/vue-resize@0.1.4
  - @fastkit/vue-transitions@0.1.5
  - @fastkit/vue-utils@0.14.2
  - @fastkit/icon-font@1.0.8
  - @fastkit/media-match@1.0.8
  - @fastkit/vue-keyboard@0.1.2
  - @fastkit/vue-action@0.2.4
  - @fastkit/vue-click-outside@0.1.4
  - @fastkit/vue-location@0.1.4

## 0.16.27

### Patch Changes

- Updated dependencies [[`275ff19`](https://github.com/dadajam4/fastkit/commit/275ff19573c4f175890ccc157d6cbb29ccc69ca3)]:
  - @fastkit/vue-form-control@0.15.16

## 0.16.26

### Patch Changes

- Updated dependencies [[`7bc95bd`](https://github.com/dadajam4/fastkit/commit/7bc95bdd725704891476079f305e28913efa6230)]:
  - @fastkit/vue-form-control@0.15.15

## 0.16.25

### Patch Changes

- Updated dependencies [[`29f8daa`](https://github.com/dadajam4/fastkit/commit/29f8daa3ad94d6b013df572affd07b55d2078471)]:
  - @fastkit/rules@0.13.2
  - @fastkit/vue-form-control@0.15.14

## 0.16.24

### Patch Changes

- [#108](https://github.com/dadajam4/fastkit/pull/108) [`1a1edf0`](https://github.com/dadajam4/fastkit/commit/1a1edf067d800500525f0832ac361b7c13e8b365) Thanks [@dadajam4](https://github.com/dadajam4)! - Improved the behavior and interface of text masks.

- Updated dependencies [[`1a1edf0`](https://github.com/dadajam4/fastkit/commit/1a1edf067d800500525f0832ac361b7c13e8b365)]:
  - @fastkit/vue-form-control@0.15.13

## 0.16.23

### Patch Changes

- Updated dependencies [[`1b573ea`](https://github.com/dadajam4/fastkit/commit/1b573ea2f02165154c9d1976997849cd5134db3d)]:
  - @fastkit/vue-form-control@0.15.12

## 0.16.22

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-form-control@0.15.11

## 0.16.21

### Patch Changes

- Updated dependencies [[`50293da`](https://github.com/dadajam4/fastkit/commit/50293daca0a56462951ecb64370c70120d120a11)]:
  - @fastkit/vue-form-control@0.15.10

## 0.16.20

### Patch Changes

- Updated dependencies [[`c6a762e`](https://github.com/dadajam4/fastkit/commit/c6a762ef12afd5961748e56b3ad119af0bd2aa50)]:
  - @fastkit/vue-form-control@0.15.9

## 0.16.19

### Patch Changes

- Updated dependencies [[`00473e6`](https://github.com/dadajam4/fastkit/commit/00473e6bd88eae75ebb1c6797c21c42776579514), [`00473e6`](https://github.com/dadajam4/fastkit/commit/00473e6bd88eae75ebb1c6797c21c42776579514)]:
  - @fastkit/vue-form-control@0.15.8
  - @fastkit/vue-stack@0.15.14

## 0.16.18

### Patch Changes

- Updated dependencies [[`4b4f647`](https://github.com/dadajam4/fastkit/commit/4b4f6476cd68d8d71ab0e8f0df9db2ed2dd608ef), [`76c39a0`](https://github.com/dadajam4/fastkit/commit/76c39a0b82f538a3fd6752e7eb05151bf1ad1d5d)]:
  - @fastkit/vue-form-control@0.15.7

## 0.16.17

### Patch Changes

- Updated dependencies [[`dab8427`](https://github.com/dadajam4/fastkit/commit/dab8427d9ad56801ea1b65f4ec31f5da96d00595)]:
  - @fastkit/vue-form-control@0.15.6

## 0.16.16

### Patch Changes

- [#93](https://github.com/dadajam4/fastkit/pull/93) [`da55ca8`](https://github.com/dadajam4/fastkit/commit/da55ca8725218849d65e06cade30a342ff299059) Thanks [@dadajam4](https://github.com/dadajam4)! - Improved slot types and extended API so that FormNode can also render errors.

- Updated dependencies [[`da55ca8`](https://github.com/dadajam4/fastkit/commit/da55ca8725218849d65e06cade30a342ff299059)]:
  - @fastkit/vue-form-control@0.15.5

## 0.16.15

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme@1.0.8
  - @fastkit/icon-font@1.0.7
  - @fastkit/media-match@1.0.7
  - @fastkit/color-scheme-gen@0.13.8
  - @fastkit/vue-color-scheme@0.14.3
  - @fastkit/vue-loading@0.14.4
  - @fastkit/media-match-gen@0.13.8
  - @fastkit/vue-media-match@0.13.8
  - @fastkit/vue-stack@0.15.13

## 0.16.14

### Patch Changes

- Updated dependencies [[`77cb4b0`](https://github.com/dadajam4/fastkit/commit/77cb4b04367d755f94ec96db1bdd92e81cbb1033)]:
  - @fastkit/vue-stack@0.15.12

## 0.16.13

### Patch Changes

- Updated dependencies [[`686710f`](https://github.com/dadajam4/fastkit/commit/686710fb445e1a1811caa2ae6ae8021df5d6d6ec)]:
  - @fastkit/vue-stack@0.15.11

## 0.16.12

### Patch Changes

- Updated dependencies [[`a41463c`](https://github.com/dadajam4/fastkit/commit/a41463cfbaa9a3082022098d7348438e77c0787a)]:
  - @fastkit/vue-stack@0.15.10

## 0.16.11

### Patch Changes

- Updated dependencies [[`1f8ee9e`](https://github.com/dadajam4/fastkit/commit/1f8ee9e42d4a1c8e0d627a2ccad56862694781ae), [`1f8ee9e`](https://github.com/dadajam4/fastkit/commit/1f8ee9e42d4a1c8e0d627a2ccad56862694781ae), [`1f8ee9e`](https://github.com/dadajam4/fastkit/commit/1f8ee9e42d4a1c8e0d627a2ccad56862694781ae)]:
  - @fastkit/vue-form-control@0.15.4
  - @fastkit/vue-action@0.2.3
  - @fastkit/vue-stack@0.15.9

## 0.16.10

### Patch Changes

- [#75](https://github.com/dadajam4/fastkit/pull/75) [`6b4ebd5`](https://github.com/dadajam4/fastkit/commit/6b4ebd5422a41f2a09d8023d8f3c01a385b616de) Thanks [@dadajam4](https://github.com/dadajam4)! - Added option for common resolution of form validation error messages.

- Updated dependencies [[`6b4ebd5`](https://github.com/dadajam4/fastkit/commit/6b4ebd5422a41f2a09d8023d8f3c01a385b616de)]:
  - @fastkit/vue-form-control@0.15.3

## 0.16.9

### Patch Changes

- Updated dependencies [[`8e25df8`](https://github.com/dadajam4/fastkit/commit/8e25df840c83d63617f5f343939fc22abf06b4a0), [`8e25df8`](https://github.com/dadajam4/fastkit/commit/8e25df840c83d63617f5f343939fc22abf06b4a0)]:
  - @fastkit/vue-form-control@0.15.2
  - @fastkit/vue-utils@0.14.1
  - @fastkit/vue-action@0.2.2
  - @fastkit/vue-app-layout@0.14.2
  - @fastkit/vue-body-scroll-lock@0.1.3
  - @fastkit/vue-click-outside@0.1.3
  - @fastkit/vue-color-scheme@0.14.2
  - @fastkit/vue-loading@0.14.3
  - @fastkit/vue-location@0.1.3
  - @fastkit/vue-resize@0.1.3
  - @fastkit/vue-scroller@0.14.2
  - @fastkit/vue-stack@0.15.8
  - @fastkit/vue-transitions@0.1.4

## 0.16.8

### Patch Changes

- Updated dependencies [[`46f2f16`](https://github.com/dadajam4/fastkit/commit/46f2f16e5b54643b01fbcd8bb173330ef23d21ee), [`46f2f16`](https://github.com/dadajam4/fastkit/commit/46f2f16e5b54643b01fbcd8bb173330ef23d21ee)]:
  - @fastkit/vue-form-control@0.15.1
  - @fastkit/vue-transitions@0.1.3
  - @fastkit/vue-stack@0.15.7

## 0.16.7

### Patch Changes

- Updated dependencies [[`8c2c6f5`](https://github.com/dadajam4/fastkit/commit/8c2c6f5b3de2214107ae355980168e74e91de65d)]:
  - @fastkit/vue-stack@0.15.6

## 0.16.6

### Patch Changes

- [#67](https://github.com/dadajam4/fastkit/pull/67) [`93488f2`](https://github.com/dadajam4/fastkit/commit/93488f21251f32ed5d577f854146815bd6307161) Thanks [@dadajam4](https://github.com/dadajam4)! - Rebuild in build dependency update.

- Updated dependencies [[`93488f2`](https://github.com/dadajam4/fastkit/commit/93488f21251f32ed5d577f854146815bd6307161)]:
  - @fastkit/vue-app-layout@0.14.1
  - @fastkit/vue-loading@0.14.2
  - @fastkit/vue-scroller@0.14.1
  - @fastkit/vue-stack@0.15.5
  - @fastkit/color-scheme@1.0.7
  - @fastkit/icon-font@1.0.6
  - @fastkit/media-match@1.0.6
  - @fastkit/color-scheme-gen@0.13.7
  - @fastkit/vue-color-scheme@0.14.1
  - @fastkit/media-match-gen@0.13.7
  - @fastkit/vue-media-match@0.13.7

## 0.16.5

### Patch Changes

- [#65](https://github.com/dadajam4/fastkit/pull/65) [`49f608b`](https://github.com/dadajam4/fastkit/commit/49f608b9bba80ad081a0018941c60d6ffeddddca) Thanks [@dadajam4](https://github.com/dadajam4)! - The alert and confirm dialogs were designed to display backdrops by default, but this was no longer being done due to the vue-stack migration.
  This behavior has been fixed and backdrops are now displayed as before.
  Backdrops can still be optionally disabled.

## 0.16.4

### Patch Changes

- Updated dependencies [[`ab6cdcb`](https://github.com/dadajam4/fastkit/commit/ab6cdcb48db76782cbac6000f65fc3748d742919)]:
  - @fastkit/vue-stack@0.15.4

## 0.16.3

### Patch Changes

- [#61](https://github.com/dadajam4/fastkit/pull/61) [`04717a8`](https://github.com/dadajam4/fastkit/commit/04717a8b395e07ae14268e2eb2f6c46db575c64d) Thanks [@dadajam4](https://github.com/dadajam4)! - Fixed incorrect tracking of activators when controlling the Stack menu with v-models and improved behavior.

- Updated dependencies [[`04717a8`](https://github.com/dadajam4/fastkit/commit/04717a8b395e07ae14268e2eb2f6c46db575c64d)]:
  - @fastkit/vue-stack@0.15.3

## 0.16.2

### Patch Changes

- [#59](https://github.com/dadajam4/fastkit/pull/59) [`bb78094`](https://github.com/dadajam4/fastkit/commit/bb7809429fecab3e97106c111a1cb7a0c7686f3c) Thanks [@dadajam4](https://github.com/dadajam4)! - Applications like Storybook instantiate multiple Vue applications. I have made modifications to ensure that even in such cases, vue-stack can accurately track the position.

- Updated dependencies [[`bb78094`](https://github.com/dadajam4/fastkit/commit/bb7809429fecab3e97106c111a1cb7a0c7686f3c)]:
  - @fastkit/vue-stack@0.15.2

## 0.16.1

### Patch Changes

- [#57](https://github.com/dadajam4/fastkit/pull/57) [`b4f0281`](https://github.com/dadajam4/fastkit/commit/b4f0281a2a0cabbc5789f3f158462a3f3e918272) Thanks [@dadajam4](https://github.com/dadajam4)! - Improved tracking of coordinates of menu elements to activator elements.

- Updated dependencies [[`b4f0281`](https://github.com/dadajam4/fastkit/commit/b4f0281a2a0cabbc5789f3f158462a3f3e918272)]:
  - @fastkit/vue-stack@0.15.1

## 0.16.0

### Minor Changes

- [#53](https://github.com/dadajam4/fastkit/pull/53) [`326fa29`](https://github.com/dadajam4/fastkit/commit/326fa29bf34fe8501be6c5a4fa190244d1068090) Thanks [@dadajam4](https://github.com/dadajam4)! - We have made vue-stack more headless and easier to customize.

### Patch Changes

- Updated dependencies [[`326fa29`](https://github.com/dadajam4/fastkit/commit/326fa29bf34fe8501be6c5a4fa190244d1068090), [`326fa29`](https://github.com/dadajam4/fastkit/commit/326fa29bf34fe8501be6c5a4fa190244d1068090)]:
  - @fastkit/vue-color-scheme@0.14.0
  - @fastkit/vue-stack@0.15.0
  - @fastkit/vue-loading@0.14.1

## 0.15.0

### Minor Changes

- [#49](https://github.com/dadajam4/fastkit/pull/49) [`53af680`](https://github.com/dadajam4/fastkit/commit/53af680b854d7f5f86c36f1ab51e43043f49eaa5) Thanks [@dadajam4](https://github.com/dadajam4)! - - Added JSDocs and improved code hints.
  - Property names with incorrect meanings have been corrected(`submiting` to `sending`).

### Patch Changes

- Updated dependencies [[`53af680`](https://github.com/dadajam4/fastkit/commit/53af680b854d7f5f86c36f1ab51e43043f49eaa5), [`53af680`](https://github.com/dadajam4/fastkit/commit/53af680b854d7f5f86c36f1ab51e43043f49eaa5)]:
  - @fastkit/vue-action@0.2.1
  - @fastkit/vue-form-control@0.15.0

## 0.14.1

### Patch Changes

- Updated dependencies [[`258cebe`](https://github.com/dadajam4/fastkit/commit/258cebe3a2a24deab71e7e5ffd9c5dd310e9cd24)]:
  - @fastkit/vue-form-control@0.14.1

## 0.14.0

### Minor Changes

- [#39](https://github.com/dadajam4/fastkit/pull/39) [`40ee82f`](https://github.com/dadajam4/fastkit/commit/40ee82f4501b88e44ad9b67918df2237298493a0) Thanks [@dadajam4](https://github.com/dadajam4)! - Updated Vue to improve type support for slots, etc.
  This improvement is based on the following Vue.js 3.3 release

  https://blog.vuejs.org/posts/vue-3-3

### Patch Changes

- Updated dependencies [[`40ee82f`](https://github.com/dadajam4/fastkit/commit/40ee82f4501b88e44ad9b67918df2237298493a0), [`40ee82f`](https://github.com/dadajam4/fastkit/commit/40ee82f4501b88e44ad9b67918df2237298493a0)]:
  - @fastkit/vue-form-control@0.14.0
  - @fastkit/vue-app-layout@0.14.0
  - @fastkit/vue-scroller@0.14.0
  - @fastkit/vue-loading@0.14.0
  - @fastkit/vue-action@0.2.0
  - @fastkit/vue-stack@0.14.0
  - @fastkit/vue-utils@0.14.0
  - @fastkit/color-scheme-gen@0.13.6
  - @fastkit/vue-color-scheme@0.13.6
  - @fastkit/vue-body-scroll-lock@0.1.2
  - @fastkit/vue-click-outside@0.1.2
  - @fastkit/vue-location@0.1.2
  - @fastkit/vue-resize@0.1.2
  - @fastkit/vue-transitions@0.1.2
  - @fastkit/media-match-gen@0.13.6
  - @fastkit/color-scheme@1.0.6
  - @fastkit/icon-font@1.0.5
  - @fastkit/media-match@1.0.5
  - @fastkit/vue-media-match@0.13.6

## 0.13.6

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme@1.0.5
  - @fastkit/icon-font@1.0.4
  - @fastkit/media-match@1.0.4
  - @fastkit/color-scheme-gen@0.13.5
  - @fastkit/vue-color-scheme@0.13.5
  - @fastkit/vue-loading@0.13.6
  - @fastkit/vue-stack@0.13.5
  - @fastkit/media-match-gen@0.13.5
  - @fastkit/vue-media-match@0.13.5

## 0.13.5

### Patch Changes

- [#33](https://github.com/dadajam4/fastkit/pull/33) [`dc6b10a4`](https://github.com/dadajam4/fastkit/commit/dc6b10a4d3279dd24de1f7f1b5113dcec52b63ad) Thanks [@dadajam4](https://github.com/dadajam4)! - Updated build to optimize CSS layers.

- Updated dependencies [[`dc6b10a4`](https://github.com/dadajam4/fastkit/commit/dc6b10a4d3279dd24de1f7f1b5113dcec52b63ad), [`dc6b10a4`](https://github.com/dadajam4/fastkit/commit/dc6b10a4d3279dd24de1f7f1b5113dcec52b63ad)]:
  - @fastkit/vue-loading@0.13.5
  - @fastkit/vue-app-layout@0.13.3
  - @fastkit/color-scheme@1.0.4
  - @fastkit/icon-font@1.0.3
  - @fastkit/media-match@1.0.3
  - @fastkit/color-scheme-gen@0.13.4
  - @fastkit/vue-color-scheme@0.13.4
  - @fastkit/vue-stack@0.13.4
  - @fastkit/media-match-gen@0.13.4
  - @fastkit/vue-media-match@0.13.4

## 0.13.4

### Patch Changes

- [#31](https://github.com/dadajam4/fastkit/pull/31) [`8e04503f`](https://github.com/dadajam4/fastkit/commit/8e04503f7acb585f50ceb482af0128e2263a94f9) Thanks [@dadajam4](https://github.com/dadajam4)! - A CSS layer has been added to vue-app-layout to properly override styles.

- Updated dependencies [[`8e04503f`](https://github.com/dadajam4/fastkit/commit/8e04503f7acb585f50ceb482af0128e2263a94f9)]:
  - @fastkit/vue-app-layout@0.13.2
  - @fastkit/color-scheme@1.0.3
  - @fastkit/icon-font@1.0.2
  - @fastkit/media-match@1.0.2
  - @fastkit/color-scheme-gen@0.13.3
  - @fastkit/vue-color-scheme@0.13.3
  - @fastkit/vue-loading@0.13.4
  - @fastkit/vue-stack@0.13.3
  - @fastkit/media-match-gen@0.13.3
  - @fastkit/vue-media-match@0.13.3

## 0.13.3

### Patch Changes

- [#29](https://github.com/dadajam4/fastkit/pull/29) [`821790ac`](https://github.com/dadajam4/fastkit/commit/821790acf74c162e584a535a7888e69bd3f1b9eb) Thanks [@dadajam4](https://github.com/dadajam4)! - A bug that was corrupting the loading display of buttons has been fixed by applying a CSS layer.

- Updated dependencies [[`821790ac`](https://github.com/dadajam4/fastkit/commit/821790acf74c162e584a535a7888e69bd3f1b9eb)]:
  - @fastkit/vue-loading@0.13.3

## 0.13.2

### Patch Changes

- Updated dependencies [[`3ed3703a`](https://github.com/dadajam4/fastkit/commit/3ed3703aa9092bf47caed6ec192ef4d5a7621d34)]:
  - @fastkit/helpers@0.13.1
  - @fastkit/dom@0.1.1
  - @fastkit/rules@0.13.1
  - @fastkit/tiny-logger@0.13.1
  - @fastkit/vue-app-layout@0.13.1
  - @fastkit/vue-body-scroll-lock@0.1.1
  - @fastkit/vue-form-control@0.13.1
  - @fastkit/vue-loading@0.13.2
  - @fastkit/vue-media-match@0.13.2
  - @fastkit/vue-resize@0.1.1
  - @fastkit/vue-stack@0.13.2
  - @fastkit/vue-transitions@0.1.1
  - @fastkit/vue-utils@0.13.1
  - @fastkit/vue-keyboard@0.1.1
  - @fastkit/vue-scroller@0.13.1
  - @fastkit/color-scheme@1.0.2
  - @fastkit/color-scheme-gen@0.13.2
  - @fastkit/media-match-gen@0.13.2
  - @fastkit/vue-color-scheme@0.13.2
  - @fastkit/vue-action@0.1.1
  - @fastkit/vue-click-outside@0.1.1
  - @fastkit/vue-location@0.1.1

## 0.13.1

### Patch Changes

- [#17](https://github.com/dadajam4/fastkit/pull/17) [`8bbadb71`](https://github.com/dadajam4/fastkit/commit/8bbadb7102edbc2bf89df54268c12be5435d5241) Thanks [@dadajam4](https://github.com/dadajam4)! - Editor-related icon settings have been added.

- Updated dependencies []:
  - @fastkit/color-scheme@1.0.1
  - @fastkit/icon-font@1.0.1
  - @fastkit/media-match@1.0.1
  - @fastkit/color-scheme-gen@0.13.1
  - @fastkit/vue-color-scheme@0.13.1
  - @fastkit/vue-loading@0.13.1
  - @fastkit/vue-stack@0.13.1
  - @fastkit/media-match-gen@0.13.1
  - @fastkit/vue-media-match@0.13.1

## 0.13.0

### Minor Changes

- First Release in Repository Migration.
