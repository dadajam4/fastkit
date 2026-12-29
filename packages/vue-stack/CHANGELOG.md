# @fastkit/vue-stack

## 1.0.1

### Patch Changes

- [#332](https://github.com/dadajam4/fastkit/pull/332) [`3763a46`](https://github.com/dadajam4/fastkit/commit/3763a468353c943f2ae2360b3b8baf9cd6ca6b15) Thanks [@dadajam4](https://github.com/dadajam4)! - Publish from GitHub Actions through npm trusted publishing

  **No functional change.** Releases are now authenticated by the GitHub Actions
  workflow that builds them instead of a long-lived npm token. Every package is
  released once so that npm can validate its new configuration.

- Updated dependencies [[`3763a46`](https://github.com/dadajam4/fastkit/commit/3763a468353c943f2ae2360b3b8baf9cd6ca6b15)]:
  - @fastkit/dom@1.0.1
  - @fastkit/helpers@1.1.1
  - @fastkit/tiny-logger@1.1.1
  - @fastkit/vue-body-scroll-lock@1.0.1
  - @fastkit/vue-click-outside@1.0.1
  - @fastkit/vue-keyboard@1.0.1
  - @fastkit/vue-resize@1.0.1
  - @fastkit/vue-transitions@1.0.1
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
  - @fastkit/dom@1.0.0
  - @fastkit/helpers@1.0.0
  - @fastkit/tiny-logger@1.0.0
  - @fastkit/vue-body-scroll-lock@1.0.0
  - @fastkit/vue-click-outside@1.0.0
  - @fastkit/vue-keyboard@1.0.0
  - @fastkit/vue-resize@1.0.0
  - @fastkit/vue-transitions@1.0.0
  - @fastkit/vue-utils@1.0.0

## 0.20.6

### Patch Changes

- [#210](https://github.com/dadajam4/fastkit/pull/210) [`ba6d02b`](https://github.com/dadajam4/fastkit/commit/ba6d02b4fd8ee9c1ca6d81b919a3eff27b3094e9) Thanks [@dadajam4](https://github.com/dadajam4)! - Stop `hideOnInvisible` from closing a stack when its activator is hidden by CSS.

  `hideOnInvisible` (default `true`) observes the activator with an
  `IntersectionObserver` and closes the stack as soon as it stops intersecting.
  An element hidden with `display: none` — or removed from the document — also
  reports `isIntersecting: false`, so the stack closed in cases that have nothing
  to do with scrolling.

  That broke a common pattern: a row action button rendered only while its row is
  hovered. Opening its menu and then moving the pointer into the popover (which is
  teleported under `.v-stack-container`) drops the row's `:hover`, the activator
  becomes `display: none`, and the menu closed the moment you tried to use it.

  Entries are now checked against `boundingClientRect`: an element that is not
  rendered generates no layout box, so only an activator that still has one — and
  is therefore genuinely outside the viewport — closes the stack. This matches the
  documented intent of the option, and matches the guard `updateActivatorRect`
  already applies to the same measurement. `hideOnInvisible={false}` is no longer
  needed as a workaround for deliberately hidden activators.

  One caveat worth knowing when you rely on this: an activator with no layout box
  cannot be measured either, so the stack keeps the last position it resolved and
  stops following the activator while it is hidden. Prefer keeping the activator
  rendered for as long as its stack is open. `data-v-stack-activated` is set on
  the activator element for exactly that (tracked as [#209](https://github.com/dadajam4/fastkit/issues/209)):

  ```scss
  .row:not(:hover) .row__menu-button:not([data-v-stack-activated]) {
    display: none;
  }
  ```

  Closes [#208](https://github.com/dadajam4/fastkit/issues/208)

## 0.20.5

### Patch Changes

- [#194](https://github.com/dadajam4/fastkit/pull/194) [`d224120`](https://github.com/dadajam4/fastkit/commit/d224120639a248468c69d83f2791983cb61c248c) Thanks [@dadajam4](https://github.com/dadajam4)! - Rename the internal menu and dialog "scheme" factories to "schema".

  `createMenuScheme` / `CreateMenuSchemeOptions` and `createDialogScheme` / `CreateDialogSchemeOptions` build the props, emits and slots definitions of a component — a description of structure, so the word is **schema**, not **scheme**.

  None of them is exported, so nothing about the public API changes. The names do reach the published `.d.mts`, though: `CreateMenuSchemaOptions` appears there as a local declaration because `DefineMenuSettings` extends it. A consumer that reached into the declaration file by name would notice; one using the package's exports would not.

- Updated dependencies [[`d224120`](https://github.com/dadajam4/fastkit/commit/d224120639a248468c69d83f2791983cb61c248c)]:
  - @fastkit/helpers@0.17.0
  - @fastkit/dom@0.4.2
  - @fastkit/tiny-logger@0.16.3
  - @fastkit/vue-body-scroll-lock@0.5.3
  - @fastkit/vue-resize@0.5.3
  - @fastkit/vue-transitions@0.5.3
  - @fastkit/vue-utils@0.18.4

## 0.20.4

### Patch Changes

- [#178](https://github.com/dadajam4/fastkit/pull/178) [`b1feb84`](https://github.com/dadajam4/fastkit/commit/b1feb84f16f5a03c105f85f38cc246fc35561861) Thanks [@dadajam4](https://github.com/dadajam4)! - Emit the vendor prefixes the supported browsers still need.

  No build target was declared anywhere, so tsdown applied no syntax lowering and lightningcss added no prefixes. The published stylesheets shipped bare `user-select`, which Safari ignores without `-webkit-`, along with `text-fill-color`, `text-size-adjust` and `text-decoration`. Consumers only got working output when their own bundler happened to re-process the CSS with a suitable target — an implicit dependency on someone else's default.

  `plugboy.project.ts` now declares one browser support policy for every workspace: Baseline "widely available" as of two years ago, resolved with `browserslist "baseline 2024"` (chrome130 / edge130 / firefox132 / safari18.2 / ios18.2), plus `node22.12`. `css.target` inherits it, so syntax lowering and prefixing always agree with the same list, and the policy is reviewed and bumped on a schedule rather than hardcoded per stylesheet.

  Only these five packages ship CSS that changes; every package's JavaScript output is byte-identical, since the syntax in use is already supported by the declared targets.

## 0.20.3

### Patch Changes

- [#175](https://github.com/dadajam4/fastkit/pull/175) [`05d8bb4`](https://github.com/dadajam4/fastkit/commit/05d8bb4385811b677e323d2137a6d0e8a65186c5) Thanks [@dadajam4](https://github.com/dadajam4)! - Emit Sass stylesheets in a deterministic order.

  `rollup-plugin-sass` appends each stylesheet to a flat array from its `transform` hook and joins that array as-is. rolldown runs `transform` concurrently, so the array ended up in whatever order the transforms happened to finish, and building the same sources twice produced CSS with the rule blocks in a different order — which matters, because that order is the cascade order. Building this repo three times produced three different `vui.css` files.

  The plugin now joins the collected entries in the bundle's module execution order, which is already stable. Every stylesheet is a module in the graph, so the order is fully determined; anything the graph does not account for keeps its collected order, after the entries that could be placed.

  No rules are added, removed or rewritten — only reordered. This was verified during the build for all five affected packages: the byte length is unchanged and the set of rule blocks is an exact permutation of the previous output. The patch bumps for the CSS-emitting packages are there because their published `.css` changes order.

- Updated dependencies [[`05d8bb4`](https://github.com/dadajam4/fastkit/commit/05d8bb4385811b677e323d2137a6d0e8a65186c5)]:
  - @fastkit/helpers@0.16.2
  - @fastkit/tiny-logger@0.16.2
  - @fastkit/vue-body-scroll-lock@0.5.2
  - @fastkit/vue-click-outside@0.5.2
  - @fastkit/vue-keyboard@0.5.2
  - @fastkit/vue-resize@0.5.2
  - @fastkit/vue-transitions@0.5.2
  - @fastkit/vue-utils@0.18.3

## 0.20.2

### Patch Changes

- [#166](https://github.com/dadajam4/fastkit/pull/166) [`88d561b`](https://github.com/dadajam4/fastkit/commit/88d561be563b26a9b1347f97b3eb9c21a3ef8730) Thanks [@dadajam4](https://github.com/dadajam4)! - Fix peer dependency ranges that had drifted behind the versions actually built against.

  - `vue-router`: widen the peer range from `^4.4.0` to `^4.4.0 || ^5.0.0` across the packages that declare it. Development moved to `vue-router@5.1.0`, but the peer range still only allowed the v4 major, which excluded v5 for consumers and pulled a stale `vue-router@4.6.4` into the lockfile via `@fastkit/vui-wysiwyg`. Both majors are now supported.
  - `@unhead/vue` (`@fastkit/vue-color-scheme`): bump the peer range from `^1.8.0` to `^3.0.0` to match the `3.1.3` version used in development. The previous range was two majors behind and emitted spurious peer warnings.

- Updated dependencies [[`88d561b`](https://github.com/dadajam4/fastkit/commit/88d561be563b26a9b1347f97b3eb9c21a3ef8730)]:
  - @fastkit/vue-utils@0.18.2

## 0.20.1

### Patch Changes

- [`d63b1af`](https://github.com/dadajam4/fastkit/commit/d63b1af8bf1bb131590ff540af82428cc60aeb7e) Thanks [@dadajam4](https://github.com/dadajam4)! - Strip the dangling `//# sourceMappingURL=*.d.mts.map` comment from emitted declaration files.

  tsdown (rolldown) appends this comment to every `.d.(m)ts` it emits but does not emit the referenced declaration map, so consumers' editors/build tools fail to resolve it. plugboy now removes the comment during build — but only when the referenced map is genuinely absent, so it becomes a no-op automatically if a future tsdown starts emitting real declaration maps.

  Every package in this monorepo is built by plugboy, so this patch re-publishes them all with declaration files that no longer point at a missing map.

- Updated dependencies [[`d63b1af`](https://github.com/dadajam4/fastkit/commit/d63b1af8bf1bb131590ff540af82428cc60aeb7e)]:
  - @fastkit/dom@0.4.1
  - @fastkit/helpers@0.16.1
  - @fastkit/tiny-logger@0.16.1
  - @fastkit/vue-body-scroll-lock@0.5.1
  - @fastkit/vue-click-outside@0.5.1
  - @fastkit/vue-keyboard@0.5.1
  - @fastkit/vue-resize@0.5.1
  - @fastkit/vue-transitions@0.5.1
  - @fastkit/vue-utils@0.18.1

## 0.20.0

### Minor Changes

- [`b824e71`](https://github.com/dadajam4/fastkit/commit/b824e7136b57649d7958e257c21e8704267380e6) Thanks [@dadajam4](https://github.com/dadajam4)! - Release due to package bundler change. No functional changes included.

- Release accompanying the plugboy bundler migration (tsup → tsdown).

  No API changes are intended for this package. The minor bump exists because the package is rebuilt with the new bundler (tsdown / rolldown), and is published together so any incidental output differences are versioned explicitly.

### Patch Changes

- [`25602cb`](https://github.com/dadajam4/fastkit/commit/25602cbe1493cbeb10456b8b0e7680983d9e2ed7) Thanks [@dadajam4](https://github.com/dadajam4)! - Update dependencies and apply the associated fixes.

- Updated dependencies [[`b824e71`](https://github.com/dadajam4/fastkit/commit/b824e7136b57649d7958e257c21e8704267380e6), [`25602cb`](https://github.com/dadajam4/fastkit/commit/25602cbe1493cbeb10456b8b0e7680983d9e2ed7)]:
  - @fastkit/vue-body-scroll-lock@0.5.0
  - @fastkit/vue-click-outside@0.5.0
  - @fastkit/vue-transitions@0.5.0
  - @fastkit/vue-keyboard@0.5.0
  - @fastkit/tiny-logger@0.16.0
  - @fastkit/vue-resize@0.5.0
  - @fastkit/vue-utils@0.18.0
  - @fastkit/helpers@0.16.0
  - @fastkit/dom@0.4.0

## 0.20.0-next.1

### Patch Changes

- Update dependencies and apply the associated fixes.

- Updated dependencies []:
  - @fastkit/vue-body-scroll-lock@0.5.0-next.1
  - @fastkit/vue-click-outside@0.5.0-next.1
  - @fastkit/vue-transitions@0.5.0-next.1
  - @fastkit/vue-keyboard@0.5.0-next.1
  - @fastkit/tiny-logger@0.16.0-next.1
  - @fastkit/vue-resize@0.5.0-next.1
  - @fastkit/vue-utils@0.18.0-next.1
  - @fastkit/helpers@0.16.0-next.1
  - @fastkit/dom@0.4.0-next.1

## 0.20.0-next.0

### Minor Changes

- Release due to package bundler change. No functional changes included.

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-body-scroll-lock@0.5.0-next.0
  - @fastkit/vue-click-outside@0.5.0-next.0
  - @fastkit/vue-transitions@0.5.0-next.0
  - @fastkit/vue-keyboard@0.5.0-next.0
  - @fastkit/tiny-logger@0.16.0-next.0
  - @fastkit/vue-resize@0.5.0-next.0
  - @fastkit/vue-utils@0.18.0-next.0
  - @fastkit/helpers@0.16.0-next.0
  - @fastkit/dom@0.4.0-next.0

## 0.19.5

### Patch Changes

- [#159](https://github.com/dadajam4/fastkit/pull/159) [`e27bb75`](https://github.com/dadajam4/fastkit/commit/e27bb75623e35c2a14f0796557404ae0cab00ecc) Thanks [@schwarz9791](https://github.com/schwarz9791)! - Fix `VMenu` not resizing its outer scroller when the inner content shrinks (e.g. collapsing an accordion or hiding nodes with `v-show`). `updateMenuRect` now clears the content element's fixed inline size before calling `getBoundingClientRect`, so the body's natural size is measured instead of the constrained one — previously the measurement was taken before the styles were cleared, leaving stale dimensions that prevented the scroller from shrinking.

## 0.19.4

### Patch Changes

- [#156](https://github.com/dadajam4/fastkit/pull/156) [`7cfef97`](https://github.com/dadajam4/fastkit/commit/7cfef975d13452f463af1942a7800876874d1e35) Thanks [@schwarz9791](https://github.com/schwarz9791)! - The CSS custom property `--v-stack-current-z-index`, indicating the current z-index, is added to the document root.

## 0.19.3

### Patch Changes

- [#154](https://github.com/dadajam4/fastkit/pull/154) [`8011038`](https://github.com/dadajam4/fastkit/commit/8011038366c5c2d276805ee27dd35a6d2ee96cd4) Thanks [@schwarz9791](https://github.com/schwarz9791)! - #### Bug Fixes
  - **refElement:** Fixed an issue where `beforeEl?.removeAttribute is not a function` error could occur when the activator element's `$el` was not an `HTMLElement` (e.g., Comment node, Text node, or Proxy instance).
  - **withDirectives:** Fixed an issue where "Runtime directive used on component with non-element root node" warning occurred when the activator slot returned a component VNode instead of an element VNode. Component VNodes are now wrapped with a `<div style="display: contents">` to ensure directives work correctly.

## 0.19.2

### Patch Changes

- #### Bug Fixes
  - **Menu:** Fixed an issue where the component would fail to initialize if `modelValue` was set to `true` on the initial render.

## 0.19.1

### Patch Changes

- Fixed an issue where `closeOnOutsideClick` did not work properly.

## 0.19.0

### Minor Changes

- Updated native event types such as PointerEvent to align with changes in Vue 3.5.

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-click-outside@0.4.0
  - @fastkit/vue-body-scroll-lock@0.4.0
  - @fastkit/vue-transitions@0.4.0
  - @fastkit/vue-keyboard@0.4.0
  - @fastkit/vue-resize@0.4.0
  - @fastkit/vue-utils@0.17.0

## 0.18.1

### Patch Changes

- Fixed an issue where the Modal was unintentionally hidden in structures like Tooltip > Modal.

## 0.18.0

### Minor Changes

- Updated major dependencies.

  This release also includes the following updates:

  ### Improved typing for event handlers

  The event object type passed to event handlers such as `onClick` has been changed from `MouseEvent` to `PointerEvent`.

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-body-scroll-lock@0.3.0
  - @fastkit/vue-click-outside@0.3.0
  - @fastkit/vue-transitions@0.3.0
  - @fastkit/vue-keyboard@0.3.0
  - @fastkit/vue-resize@0.3.0
  - @fastkit/vue-utils@0.16.0
  - @fastkit/helpers@0.15.0
  - @fastkit/dom@0.3.0
  - @fastkit/tiny-logger@0.15.0

## 0.17.4

### Patch Changes

- Fixed an edge case where an exception occurred during the attribute reset process on the activator element.

## 0.17.3

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.13
  - @fastkit/vue-body-scroll-lock@0.2.14
  - @fastkit/vue-click-outside@0.2.13
  - @fastkit/vue-resize@0.2.13
  - @fastkit/vue-transitions@0.2.14

## 0.17.2

### Patch Changes

- Fixed an issue in the calculation process of menu element size and position.

  Previously, when a menu element was resized, the correction process was triggered immediately upon detection by `ResizeObserver`. However, in certain cases, the following warning could occur:

  ```
  ResizeObserver loop completed with undelivered notifications
  ```

  To prevent this warning, the resize correction process is now deferred until the `requestAnimationFrame` callback timing after a resize is detected. This change has no visual impact on existing behavior.

## 0.17.1

### Patch Changes

- Specifications and options have been added to identify stack activator elements.

  ### `stackType` added to activator slot element attributes

  When `stackType` is specified in `useStackControl()` or `defineMenuComponent()`, it will now be applied as a `data-v-stack-type` attribute.

  ### New option for adding attributes to activator slot elements

  A new option `activatorAttrs` has been added to `useStackControl()`, `defineMenuComponent()`, and the Stack component props.
  By setting attributes or a function that returns attributes to this option, additional element attributes will be applied to the activator slot.

  ```ts
  export const menuComponent = defineMenuComponent({
    stackType: 'MyMenu',
    activatorAttrs: () => ({
      class: 'this-is-my-menu-activator',
    }),
  });
  ```

## 0.17.0

### Minor Changes

- Various improvements were added for supporting nested Stack elements, as well as minor behavior fixes when using hover. This is mainly useful for implementing nested floating menus.

  ### Fix for onMouseenter behavior

  Fixed an issue where the stack content would not be shown if the mouse entered the activator element while the stack was in a hide transition animation.

  ### Added parent, children, and allChildren properties

  Properties were added to `VStackControl` for referencing parent-child relationships.
  - `parent` The VStackControl instance in the parent hierarchy of the component tree.
  - `children` List of VStackControl instances located below this component in the component tree.
  - `allChildren` List of all nested VStackControl instances, including children.

  ### Improved hide logic on onMouseleave

  When the mouse leaves the activator or stack content, the stack will continue to be shown if the mouse is over the activator or stack content of any of its child stacks.
  This allows nested floating menus to be implemented more naturally.

## 0.16.20

### Patch Changes

- When a Stack is active, an attribute is now added to its activator element.
  The following attribute will be applied:

  ```ts
  export const V_STACK_ACTIVATED_ATTR = 'data-v-stack-activated';
  ```

## 0.16.19

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.12
  - @fastkit/vue-body-scroll-lock@0.2.13
  - @fastkit/vue-click-outside@0.2.12
  - @fastkit/vue-resize@0.2.12
  - @fastkit/vue-transitions@0.2.13

## 0.16.18

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.11
  - @fastkit/vue-body-scroll-lock@0.2.12
  - @fastkit/vue-click-outside@0.2.11
  - @fastkit/vue-resize@0.2.11
  - @fastkit/vue-transitions@0.2.12

## 0.16.17

### Patch Changes

- Added `forceEdgeMargin` option to VMenu to always enforce `edgeMargin` from the screen edge, preventing snapping outside the margin.

## 0.16.16

### Patch Changes

- Fixed the style of the slide animation.

## 0.16.15

### Patch Changes

- Added an option to automatically hide floating elements.

## 0.16.14

### Patch Changes

- Improved: Pointer no longer responds during slide transitions.

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.10
  - @fastkit/vue-body-scroll-lock@0.2.11
  - @fastkit/vue-click-outside@0.2.10
  - @fastkit/vue-resize@0.2.10
  - @fastkit/vue-transitions@0.2.11

## 0.16.13

### Patch Changes

- Fixed an issue where the y-coordinate of the Menu bubble would shift due to scrolling.

## 0.16.12

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.9
  - @fastkit/helpers@0.14.5
  - @fastkit/vue-body-scroll-lock@0.2.10
  - @fastkit/vue-click-outside@0.2.9
  - @fastkit/vue-resize@0.2.9
  - @fastkit/vue-transitions@0.2.10
  - @fastkit/dom@0.2.6
  - @fastkit/tiny-logger@0.14.5
  - @fastkit/vue-keyboard@0.2.5

## 0.16.11

### Patch Changes

- Updated dependencies.

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.8
  - @fastkit/vue-body-scroll-lock@0.2.9
  - @fastkit/vue-click-outside@0.2.8
  - @fastkit/vue-resize@0.2.8
  - @fastkit/vue-transitions@0.2.9

## 0.16.10

### Patch Changes

- Fixed an issue where the focus would be lost from the initially focused element when starting the stack.

## 0.16.9

### Patch Changes

- Updated dependencies only.

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.7
  - @fastkit/vue-body-scroll-lock@0.2.8
  - @fastkit/vue-click-outside@0.2.7
  - @fastkit/vue-resize@0.2.7
  - @fastkit/vue-transitions@0.2.8

## 0.16.8

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.6
  - @fastkit/vue-body-scroll-lock@0.2.7
  - @fastkit/vue-click-outside@0.2.6
  - @fastkit/vue-resize@0.2.6
  - @fastkit/vue-transitions@0.2.7

## 0.16.7

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.14.4
  - @fastkit/dom@0.2.5
  - @fastkit/tiny-logger@0.14.4
  - @fastkit/vue-body-scroll-lock@0.2.6
  - @fastkit/vue-resize@0.2.5
  - @fastkit/vue-transitions@0.2.6
  - @fastkit/vue-utils@0.15.5
  - @fastkit/vue-keyboard@0.2.4
  - @fastkit/vue-click-outside@0.2.5

## 0.16.6

### Patch Changes

- I've added the following features to the stack:
  - Added `disabled` option to the stack.
  - Added missing stack control type to MenuAPI.

## 0.16.5

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.14.3
  - @fastkit/dom@0.2.4
  - @fastkit/tiny-logger@0.14.3
  - @fastkit/vue-body-scroll-lock@0.2.5
  - @fastkit/vue-resize@0.2.4
  - @fastkit/vue-transitions@0.2.5
  - @fastkit/vue-utils@0.15.4
  - @fastkit/vue-keyboard@0.2.3
  - @fastkit/vue-click-outside@0.2.4

## 0.16.4

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.14.2
  - @fastkit/dom@0.2.3
  - @fastkit/tiny-logger@0.14.2
  - @fastkit/vue-body-scroll-lock@0.2.4
  - @fastkit/vue-resize@0.2.3
  - @fastkit/vue-transitions@0.2.4
  - @fastkit/vue-utils@0.15.3
  - @fastkit/vue-keyboard@0.2.2
  - @fastkit/vue-click-outside@0.2.3

## 0.16.3

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.2
  - @fastkit/vue-body-scroll-lock@0.2.3
  - @fastkit/vue-click-outside@0.2.2
  - @fastkit/vue-resize@0.2.2
  - @fastkit/vue-transitions@0.2.3

## 0.16.2

### Patch Changes

- Updated dependencies []:
  - @fastkit/dom@0.2.2
  - @fastkit/vue-body-scroll-lock@0.2.2
  - @fastkit/vue-transitions@0.2.2

## 0.16.1

### Patch Changes

- Reverted the removal of the `main` field that was introduced in the previous release and restored support for the old `moduleResolution`.

- Updated dependencies []:
  - @fastkit/vue-body-scroll-lock@0.2.1
  - @fastkit/vue-click-outside@0.2.1
  - @fastkit/vue-transitions@0.2.1
  - @fastkit/vue-keyboard@0.2.1
  - @fastkit/tiny-logger@0.14.1
  - @fastkit/vue-resize@0.2.1
  - @fastkit/vue-utils@0.15.1
  - @fastkit/helpers@0.14.1
  - @fastkit/dom@0.2.1

## 0.16.0

### Minor Changes

- This release includes no functional changes, but it contains the following important updates:
  - Now adheres to ES Modules and the latest TypeScript standards, and the output for the `main` field and `typesVersions` is no longer generated.

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-body-scroll-lock@0.2.0
  - @fastkit/vue-click-outside@0.2.0
  - @fastkit/vue-transitions@0.2.0
  - @fastkit/vue-keyboard@0.2.0
  - @fastkit/tiny-logger@0.14.0
  - @fastkit/vue-resize@0.2.0
  - @fastkit/vue-utils@0.15.0
  - @fastkit/helpers@0.14.0
  - @fastkit/dom@0.2.0

## 0.15.53

### Patch Changes

- Refactored internal implementation due to a review of ESLint rules, with no changes to the specifications.

- Updated dependencies []:
  - @fastkit/vue-body-scroll-lock@0.1.19
  - @fastkit/vue-click-outside@0.1.20
  - @fastkit/vue-resize@0.1.19
  - @fastkit/vue-utils@0.14.17
  - @fastkit/helpers@0.13.8
  - @fastkit/dom@0.1.8
  - @fastkit/vue-transitions@0.1.23
  - @fastkit/vue-keyboard@0.1.8
  - @fastkit/tiny-logger@0.13.8

## 0.15.52

### Patch Changes

- Fixed cases where `cancelHandler` was not being dispatched, such as when the ESC key was pressed.

## 0.15.51

### Patch Changes

- Added the `guardInProgressType` getter to check the type of the stack resolution handler currently in progress.

## 0.15.50

### Patch Changes

- Added `cancelHandler` to handle stack resolution with negative values, allowing for asynchronous handling when resolving the stack with negative values.

## 0.15.49

### Patch Changes

- Added the `resolveHandler` option for performing custom validation and asynchronous processing in the stack's resolve process, along with the `guardInProgress` getter to determine if asynchronous processing is in progress.

  Additionally, fixed an issue where the stack was hidden even on failed navigation when `closeOnNavigation` was set to `true`.

## 0.15.48

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.16
  - @fastkit/vue-body-scroll-lock@0.1.18
  - @fastkit/vue-click-outside@0.1.19
  - @fastkit/vue-resize@0.1.18
  - @fastkit/vue-transitions@0.1.22

## 0.15.47

### Patch Changes

- Fixed an issue with the incorrect placement of class and style attributes when `manualAttrs` is set to `true`.

## 0.15.46

### Patch Changes

- Added options for manually rendering the class and style attributes of Stack elements.

## 0.15.45

### Patch Changes

- Added the ability to specify options for `closeOnOutsideClick` and `persistent` when initializing the stack.

## 0.15.44

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.15
  - @fastkit/vue-body-scroll-lock@0.1.17
  - @fastkit/vue-click-outside@0.1.18
  - @fastkit/vue-resize@0.1.17
  - @fastkit/vue-transitions@0.1.21

## 0.15.43

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-transitions@0.1.20

## 0.15.42

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-transitions@0.1.19

## 0.15.41

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-transitions@0.1.18

## 0.15.40

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.14
  - @fastkit/vue-body-scroll-lock@0.1.16
  - @fastkit/vue-click-outside@0.1.17
  - @fastkit/vue-resize@0.1.16
  - @fastkit/vue-transitions@0.1.17

## 0.15.39

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.13
  - @fastkit/vue-body-scroll-lock@0.1.15
  - @fastkit/vue-click-outside@0.1.16
  - @fastkit/vue-resize@0.1.15
  - @fastkit/vue-transitions@0.1.16

## 0.15.38

### Patch Changes

- Fixed an issue in the Tab key-based closing process where the `not-focused` evaluation was not functioning correctly.

## 0.15.37

### Patch Changes

- Added an option for automatically closing the stack with the Tab key.

## 0.15.36

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.13.7
  - @fastkit/dom@0.1.7
  - @fastkit/tiny-logger@0.13.7
  - @fastkit/vue-body-scroll-lock@0.1.14
  - @fastkit/vue-resize@0.1.14
  - @fastkit/vue-transitions@0.1.15
  - @fastkit/vue-utils@0.14.12
  - @fastkit/vue-keyboard@0.1.7
  - @fastkit/vue-click-outside@0.1.15

## 0.15.35

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.13.6
  - @fastkit/dom@0.1.6
  - @fastkit/tiny-logger@0.13.6
  - @fastkit/vue-body-scroll-lock@0.1.13
  - @fastkit/vue-resize@0.1.13
  - @fastkit/vue-transitions@0.1.14
  - @fastkit/vue-utils@0.14.11
  - @fastkit/vue-keyboard@0.1.6
  - @fastkit/vue-click-outside@0.1.14

## 0.15.34

### Patch Changes

- Added the ability to specify the initial value for `backdrop` during the initialization of `VDialog`.

## 0.15.33

### Patch Changes

- Added the ability to specify the initial value for `scrollLock` during the initialization of `VDialog`.

## 0.15.32

### Patch Changes

- Added JSDoc to Stack-related implementation

## 0.15.31

### Patch Changes

- Changed Menu component's free size specification from `false` to conform to maximum size specification, set to `"free"`.

## 0.15.30

### Patch Changes

- Added the capability to disable properties associated with the size of the Menu component by setting them to `false`.

## 0.15.29

### Patch Changes

- Fixed an issue where coordinate calculations were incorrect when specifying `disallow` for the `overlap` attribute.

## 0.15.28

### Patch Changes

- Extended `overlap` attribute in the menu component, adding settings to prevent overlap with the activator.

## 0.15.27

### Patch Changes

- Exposed CSS variables for coordinates to facilitate easier rendering of speech bubble-style UI.

## 0.15.26

### Patch Changes

- Implemented the ability to set minimum width and height for the Menu component.

## 0.15.25

### Patch Changes

- Added the ability to dynamically set an object to the `attrs` option in the Menu component using a function.

## 0.15.24

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.13.5
  - @fastkit/dom@0.1.5
  - @fastkit/tiny-logger@0.13.5
  - @fastkit/vue-body-scroll-lock@0.1.12
  - @fastkit/vue-resize@0.1.12
  - @fastkit/vue-transitions@0.1.13
  - @fastkit/vue-utils@0.14.10
  - @fastkit/vue-keyboard@0.1.5
  - @fastkit/vue-click-outside@0.1.13

## 0.15.23

### Patch Changes

- Updated dependencies []:
  - @fastkit/helpers@0.13.4
  - @fastkit/dom@0.1.4
  - @fastkit/tiny-logger@0.13.4
  - @fastkit/vue-body-scroll-lock@0.1.11
  - @fastkit/vue-resize@0.1.11
  - @fastkit/vue-transitions@0.1.12
  - @fastkit/vue-utils@0.14.9
  - @fastkit/vue-keyboard@0.1.4
  - @fastkit/vue-click-outside@0.1.12

## 0.15.22

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.8
  - @fastkit/vue-body-scroll-lock@0.1.10
  - @fastkit/vue-click-outside@0.1.11
  - @fastkit/vue-resize@0.1.10
  - @fastkit/vue-transitions@0.1.11

## 0.15.21

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.7
  - @fastkit/vue-body-scroll-lock@0.1.9
  - @fastkit/vue-click-outside@0.1.10
  - @fastkit/vue-resize@0.1.9
  - @fastkit/vue-transitions@0.1.10

## 0.15.20

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.6
  - @fastkit/vue-body-scroll-lock@0.1.8
  - @fastkit/vue-click-outside@0.1.9
  - @fastkit/vue-resize@0.1.8
  - @fastkit/vue-transitions@0.1.9

## 0.15.19

### Patch Changes

- Now accepts an `include` option to pass to the `click-outside` directive.

- Updated dependencies []:
  - @fastkit/vue-click-outside@0.1.8

## 0.15.18

### Patch Changes

- Updated dependencies [[`811800c`](https://github.com/dadajam4/fastkit/commit/811800c8aec5dc1236a887e35aa846560b8c40f7)]:
  - @fastkit/vue-utils@0.14.5
  - @fastkit/vue-body-scroll-lock@0.1.7
  - @fastkit/vue-click-outside@0.1.7
  - @fastkit/vue-resize@0.1.7
  - @fastkit/vue-transitions@0.1.8

## 0.15.17

### Patch Changes

- Updated dependencies [[`25885d2`](https://github.com/dadajam4/fastkit/commit/25885d2139c445478ce9aa7ff03539398f28cd55)]:
  - @fastkit/vue-utils@0.14.4
  - @fastkit/vue-body-scroll-lock@0.1.6
  - @fastkit/vue-click-outside@0.1.6
  - @fastkit/vue-resize@0.1.6
  - @fastkit/vue-transitions@0.1.7

## 0.15.16

### Patch Changes

- [#122](https://github.com/dadajam4/fastkit/pull/122) [`d0c96fa`](https://github.com/dadajam4/fastkit/commit/d0c96faf96b6c91bcb8bc0b1ca9d22fc8ede303e) Thanks [@dadajam4](https://github.com/dadajam4)! - Update major and non-major packages

- Updated dependencies [[`d0c96fa`](https://github.com/dadajam4/fastkit/commit/d0c96faf96b6c91bcb8bc0b1ca9d22fc8ede303e)]:
  - @fastkit/helpers@0.13.3
  - @fastkit/dom@0.1.3
  - @fastkit/tiny-logger@0.13.3
  - @fastkit/vue-body-scroll-lock@0.1.5
  - @fastkit/vue-click-outside@0.1.5
  - @fastkit/vue-keyboard@0.1.3
  - @fastkit/vue-resize@0.1.5
  - @fastkit/vue-transitions@0.1.6
  - @fastkit/vue-utils@0.14.3

## 0.15.15

### Patch Changes

- Updated dependencies [[`5b881b9`](https://github.com/dadajam4/fastkit/commit/5b881b94ce1852c12cc3c8f6954564d5235cba4d)]:
  - @fastkit/tiny-logger@0.13.2
  - @fastkit/helpers@0.13.2
  - @fastkit/dom@0.1.2
  - @fastkit/vue-body-scroll-lock@0.1.4
  - @fastkit/vue-resize@0.1.4
  - @fastkit/vue-transitions@0.1.5
  - @fastkit/vue-utils@0.14.2
  - @fastkit/vue-keyboard@0.1.2
  - @fastkit/vue-click-outside@0.1.4

## 0.15.14

### Patch Changes

- [#100](https://github.com/dadajam4/fastkit/pull/100) [`00473e6`](https://github.com/dadajam4/fastkit/commit/00473e6bd88eae75ebb1c6797c21c42776579514) Thanks [@dadajam4](https://github.com/dadajam4)! - - Removed package [vue-color-scheme](https://github.com/dadajam4/fastkit/tree/main/packages/vue-color-scheme) that were no longer needed.
  - Fixed the `allowOverflow` setting on the menu component so that it will properly extend off the screen instead of trying to fit inside the screen.

## 0.15.13

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-color-scheme@0.14.3

## 0.15.12

### Patch Changes

- [#83](https://github.com/dadajam4/fastkit/pull/83) [`77cb4b0`](https://github.com/dadajam4/fastkit/commit/77cb4b04367d755f94ec96db1bdd92e81cbb1033) Thanks [@dadajam4](https://github.com/dadajam4)! - Scale transition did not animate correctly when leave.

## 0.15.11

### Patch Changes

- [#81](https://github.com/dadajam4/fastkit/pull/81) [`686710f`](https://github.com/dadajam4/fastkit/commit/686710fb445e1a1811caa2ae6ae8021df5d6d6ec) Thanks [@dadajam4](https://github.com/dadajam4)! - Fixed that the coordinates were not properly normalized when the maximum size (width/height) of Menu was specified.

## 0.15.10

### Patch Changes

- [#79](https://github.com/dadajam4/fastkit/pull/79) [`a41463c`](https://github.com/dadajam4/fastkit/commit/a41463cfbaa9a3082022098d7348438e77c0787a) Thanks [@dadajam4](https://github.com/dadajam4)! - Fixed that the coordinates were not properly normalized when the maximum size (width/height) of Menu was specified.

## 0.15.9

### Patch Changes

- [#77](https://github.com/dadajam4/fastkit/pull/77) [`1f8ee9e`](https://github.com/dadajam4/fastkit/commit/1f8ee9e42d4a1c8e0d627a2ccad56862694781ae) Thanks [@dadajam4](https://github.com/dadajam4)! - The maximum size of the Menu component can now be set by a custom function.

## 0.15.8

### Patch Changes

- Updated dependencies [[`8e25df8`](https://github.com/dadajam4/fastkit/commit/8e25df840c83d63617f5f343939fc22abf06b4a0)]:
  - @fastkit/vue-utils@0.14.1
  - @fastkit/vue-body-scroll-lock@0.1.3
  - @fastkit/vue-click-outside@0.1.3
  - @fastkit/vue-color-scheme@0.14.2
  - @fastkit/vue-resize@0.1.3
  - @fastkit/vue-transitions@0.1.4

## 0.15.7

### Patch Changes

- Updated dependencies [[`46f2f16`](https://github.com/dadajam4/fastkit/commit/46f2f16e5b54643b01fbcd8bb173330ef23d21ee)]:
  - @fastkit/vue-transitions@0.1.3

## 0.15.6

### Patch Changes

- [#69](https://github.com/dadajam4/fastkit/pull/69) [`8c2c6f5`](https://github.com/dadajam4/fastkit/commit/8c2c6f5b3de2214107ae355980168e74e91de65d) Thanks [@dadajam4](https://github.com/dadajam4)! - Improved the menu component generated by `defineMenuComponent()`, where the calculation process of coordinates in resizing menus and activators failed in some cases.

## 0.15.5

### Patch Changes

- [#67](https://github.com/dadajam4/fastkit/pull/67) [`93488f2`](https://github.com/dadajam4/fastkit/commit/93488f21251f32ed5d577f854146815bd6307161) Thanks [@dadajam4](https://github.com/dadajam4)! - Rebuild in build dependency update.

- Updated dependencies []:
  - @fastkit/vue-color-scheme@0.14.1

## 0.15.4

### Patch Changes

- [#63](https://github.com/dadajam4/fastkit/pull/63) [`ab6cdcb`](https://github.com/dadajam4/fastkit/commit/ab6cdcb48db76782cbac6000f65fc3748d742919) Thanks [@dadajam4](https://github.com/dadajam4)! - Fixed incorrect coordinates when backdrop elements are displayed while content is scrolled.

## 0.15.3

### Patch Changes

- [#61](https://github.com/dadajam4/fastkit/pull/61) [`04717a8`](https://github.com/dadajam4/fastkit/commit/04717a8b395e07ae14268e2eb2f6c46db575c64d) Thanks [@dadajam4](https://github.com/dadajam4)! - Fixed incorrect tracking of activators when controlling the Stack menu with v-models and improved behavior.

## 0.15.2

### Patch Changes

- [#59](https://github.com/dadajam4/fastkit/pull/59) [`bb78094`](https://github.com/dadajam4/fastkit/commit/bb7809429fecab3e97106c111a1cb7a0c7686f3c) Thanks [@dadajam4](https://github.com/dadajam4)! - Applications like Storybook instantiate multiple Vue applications. I have made modifications to ensure that even in such cases, vue-stack can accurately track the position.

## 0.15.1

### Patch Changes

- [#57](https://github.com/dadajam4/fastkit/pull/57) [`b4f0281`](https://github.com/dadajam4/fastkit/commit/b4f0281a2a0cabbc5789f3f158462a3f3e918272) Thanks [@dadajam4](https://github.com/dadajam4)! - Improved tracking of coordinates of menu elements to activator elements.

## 0.15.0

### Minor Changes

- [#53](https://github.com/dadajam4/fastkit/pull/53) [`326fa29`](https://github.com/dadajam4/fastkit/commit/326fa29bf34fe8501be6c5a4fa190244d1068090) Thanks [@dadajam4](https://github.com/dadajam4)! - We have made vue-stack more headless and easier to customize.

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
  - @fastkit/vue-body-scroll-lock@0.1.2
  - @fastkit/vue-click-outside@0.1.2
  - @fastkit/vue-resize@0.1.2
  - @fastkit/vue-transitions@0.1.2
  - @fastkit/color-scheme@1.0.6

## 0.13.5

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme@1.0.5
  - @fastkit/vue-color-scheme@0.13.5

## 0.13.4

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme@1.0.4
  - @fastkit/vue-color-scheme@0.13.4

## 0.13.3

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme@1.0.3
  - @fastkit/vue-color-scheme@0.13.3

## 0.13.2

### Patch Changes

- Updated dependencies [[`3ed3703a`](https://github.com/dadajam4/fastkit/commit/3ed3703aa9092bf47caed6ec192ef4d5a7621d34)]:
  - @fastkit/helpers@0.13.1
  - @fastkit/dom@0.1.1
  - @fastkit/tiny-logger@0.13.1
  - @fastkit/vue-body-scroll-lock@0.1.1
  - @fastkit/vue-resize@0.1.1
  - @fastkit/vue-transitions@0.1.1
  - @fastkit/vue-utils@0.13.1
  - @fastkit/vue-keyboard@0.1.1
  - @fastkit/color-scheme@1.0.2
  - @fastkit/vue-color-scheme@0.13.2
  - @fastkit/vue-click-outside@0.1.1

## 0.13.1

### Patch Changes

- Updated dependencies []:
  - @fastkit/color-scheme@1.0.1
  - @fastkit/vue-color-scheme@0.13.1

## 0.13.0

### Minor Changes

- First Release in Repository Migration.
