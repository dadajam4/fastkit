# @fastkit/vue-action

## 1.2.0

### Minor Changes

- [#330](https://github.com/dadajam4/fastkit/pull/330) [`111251d`](https://github.com/dadajam4/fastkit/commit/111251dd884ce7b54e327b8d08f3e22a14d937cb) Thanks [@dadajam4](https://github.com/dadajam4)! - Call `onClick` on links that have `target` or are clicked with a modifier key

  With `href` or `to`, `onClick` was silently skipped when the link had `target`,
  or when it was clicked with Ctrl, Meta, Shift or Alt. It is now called, like on
  a plain `<a>` or a RouterLink. The browser still handles the navigation.

  **Check your code.** If a link has both `target` and `onClick`, `onClick` now
  runs on a normal click too. To keep the new tab from opening, call
  `event.preventDefault()` in `onClick`.

  `onClick` is not called when the link is disabled. `guard` is still not called in
  these cases: it is async, so it cannot hold back a navigation done by the browser.

## 1.1.0

### Minor Changes

- [#316](https://github.com/dadajam4/fastkit/pull/316) [`ef740ad`](https://github.com/dadajam4/fastkit/commit/ef740ad9ca2b1ad371212d2860cf3e1c9e907a89) Thanks [@dadajam4](https://github.com/dadajam4)! - Navigate to the rendered `href` on click, parse string `to` correctly, and render disabled links without `href`

  **Navigation on click.** With `to`, a click now calls the `navigate` function
  that the RouterLink component passes to its slot, instead of resolving `to`
  again with `router.push`. The click goes where the rendered `href` points, so
  anything the RouterLink applies to the location (for example NuxtLink's
  `trailingSlash`, or a wrapper that adds a locale prefix) also applies to the
  navigation. When the slot does not provide `navigate`, the previous
  `router.push` is used as before.

  `registerRouteActionHandler` is now only called in that fallback. If you
  registered a handler only to keep the navigation in sync with your RouterLink
  component, it is no longer needed.

  **String `to`.**

  - The hash keeps its leading `#`. `/a/#b` used to navigate to `/a/b`.
  - The query is parsed with Vue Router's `parseQuery`: values are decoded, `=`
    inside a value is kept, and repeated keys become arrays.
  - A `to` with a protocol (`https:`, `tel:`, `mailto:`, …) or a
    protocol-relative `to` (`//example.com`) is rendered as a plain `<a href>`
    instead of being joined to the current path. `isExternalLocation()` is
    exported for the same check.

  **Disabled links.** A disabled link (with `to` or `href`) is now rendered
  without `href`, with `role="link"` and `aria-disabled="true"`, and without the
  `disabled` attribute, which `<a>` does not have. It used to keep its `href`, so
  a modifier-key click, a middle click or a `target` still followed it, and a
  disabled `href` link without `guard` or `onClick` was followed on a plain click.
  Buttons keep the `disabled` attribute.

  If your styles select a disabled link with `[disabled]`, also select
  `[aria-disabled='true']`.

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
  - @fastkit/vue-utils@1.0.0

## 0.6.4

### Patch Changes

- Updated dependencies [[`d224120`](https://github.com/dadajam4/fastkit/commit/d224120639a248468c69d83f2791983cb61c248c)]:
  - @fastkit/helpers@0.17.0
  - @fastkit/vue-utils@0.18.4

## 0.6.3

### Patch Changes

- [#175](https://github.com/dadajam4/fastkit/pull/175) [`05d8bb4`](https://github.com/dadajam4/fastkit/commit/05d8bb4385811b677e323d2137a6d0e8a65186c5) Thanks [@dadajam4](https://github.com/dadajam4)! - Rebuild with the updated toolchain. No functional changes.

  `tsdown` moved from 0.22.3 to 0.22.14 (and with it rolldown from 1.1.3 to 1.2.0), which changes the emitted output even for packages whose sources are untouched — rolldown hoists some expressions into local bindings, and declaration printing differs in where it wraps lines. Comparing every `dist` file against `main`, built twice per side to filter out the known non-reproducible declaration output, 56 packages differ across 59 `.d.mts`, 26 `.map`, 18 `.mjs` and 1 `.css` file, all of them incidental.

  A few packages here also carry a refreshed dependency range — `fs-extra` 11.4.0, `typescript-eslint` 8.65.0, `eslint-plugin-vue` 10.10.0, `@vanilla-extract/rollup-plugin` 1.5.4. Each stays within the major the previous range already allowed, so resolution does not change for anyone; the declarations are just brought back in line.

  These are published together so the incidental output differences are versioned explicitly, rather than riding along unannounced in whatever release happens to touch these packages next.

- Updated dependencies [[`05d8bb4`](https://github.com/dadajam4/fastkit/commit/05d8bb4385811b677e323d2137a6d0e8a65186c5)]:
  - @fastkit/helpers@0.16.2
  - @fastkit/vue-utils@0.18.3

## 0.6.2

### Patch Changes

- [#166](https://github.com/dadajam4/fastkit/pull/166) [`88d561b`](https://github.com/dadajam4/fastkit/commit/88d561be563b26a9b1347f97b3eb9c21a3ef8730) Thanks [@dadajam4](https://github.com/dadajam4)! - Fix peer dependency ranges that had drifted behind the versions actually built against.

  - `vue-router`: widen the peer range from `^4.4.0` to `^4.4.0 || ^5.0.0` across the packages that declare it. Development moved to `vue-router@5.1.0`, but the peer range still only allowed the v4 major, which excluded v5 for consumers and pulled a stale `vue-router@4.6.4` into the lockfile via `@fastkit/vui-wysiwyg`. Both majors are now supported.
  - `@unhead/vue` (`@fastkit/vue-color-scheme`): bump the peer range from `^1.8.0` to `^3.0.0` to match the `3.1.3` version used in development. The previous range was two majors behind and emitted spurious peer warnings.

- Updated dependencies [[`88d561b`](https://github.com/dadajam4/fastkit/commit/88d561be563b26a9b1347f97b3eb9c21a3ef8730)]:
  - @fastkit/vue-utils@0.18.2

## 0.6.1

### Patch Changes

- [`d63b1af`](https://github.com/dadajam4/fastkit/commit/d63b1af8bf1bb131590ff540af82428cc60aeb7e) Thanks [@dadajam4](https://github.com/dadajam4)! - Strip the dangling `//# sourceMappingURL=*.d.mts.map` comment from emitted declaration files.

  tsdown (rolldown) appends this comment to every `.d.(m)ts` it emits but does not emit the referenced declaration map, so consumers' editors/build tools fail to resolve it. plugboy now removes the comment during build — but only when the referenced map is genuinely absent, so it becomes a no-op automatically if a future tsdown starts emitting real declaration maps.

  Every package in this monorepo is built by plugboy, so this patch re-publishes them all with declaration files that no longer point at a missing map.

- Updated dependencies [[`d63b1af`](https://github.com/dadajam4/fastkit/commit/d63b1af8bf1bb131590ff540af82428cc60aeb7e)]:
  - @fastkit/helpers@0.16.1
  - @fastkit/vue-utils@0.18.1

## 0.6.0

### Minor Changes

- [`b824e71`](https://github.com/dadajam4/fastkit/commit/b824e7136b57649d7958e257c21e8704267380e6) Thanks [@dadajam4](https://github.com/dadajam4)! - Release due to package bundler change. No functional changes included.

- Release accompanying the plugboy bundler migration (tsup → tsdown).

  No API changes are intended for this package. The minor bump exists because the package is rebuilt with the new bundler (tsdown / rolldown), and is published together so any incidental output differences are versioned explicitly.

### Patch Changes

- [`25602cb`](https://github.com/dadajam4/fastkit/commit/25602cbe1493cbeb10456b8b0e7680983d9e2ed7) Thanks [@dadajam4](https://github.com/dadajam4)! - Update dependencies and apply the associated fixes.

- Updated dependencies [[`b824e71`](https://github.com/dadajam4/fastkit/commit/b824e7136b57649d7958e257c21e8704267380e6), [`25602cb`](https://github.com/dadajam4/fastkit/commit/25602cbe1493cbeb10456b8b0e7680983d9e2ed7)]:
  - @fastkit/vue-utils@0.18.0
  - @fastkit/helpers@0.16.0

## 0.6.0-next.1

### Patch Changes

- Update dependencies and apply the associated fixes.

- Updated dependencies []:
  - @fastkit/vue-utils@0.18.0-next.1
  - @fastkit/helpers@0.16.0-next.1

## 0.6.0-next.0

### Minor Changes

- Release due to package bundler change. No functional changes included.

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.18.0-next.0
  - @fastkit/helpers@0.16.0-next.0

## 0.5.0

### Minor Changes

- Updated native event types such as PointerEvent to align with changes in Vue 3.5.

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.17.0

## 0.4.0

### Minor Changes

- Updated major dependencies.

  This release also includes the following updates:

  ### Improved typing for event handlers

  The event object type passed to event handlers such as `onClick` has been changed from `MouseEvent` to `PointerEvent`.

  ### Support for wrapping actionable elements with custom render logic

  Actionable elements can now be wrapped with arbitrary render logic, including the addition of custom props. For example:

  ```ts
  // 1. Extend the '@fastkit/vue-action' interface
  declare module '@fastkit/vue-action' {
    interface ActionableCustomProps {
      /**
       * Reason why this element is disabled.
       *
       * If set, hovering over the disabled element will display the reason
       * using `VDisabledReason`.
       */
      disabledReason: PropType<string | (() => VNodeChild) | DisabledReasonInput>;
    }
  }

  // 2. Handle `disabledReason` as a custom attribute of '@fastkit/vue-action'
  registerActionableAttrsResolver((attrs, ctx) => {
    const disabledReason = ctx.getAttr('disabledReason');
    if (disabledReason) {
      // Remove disabledReason from the original attrs
      // (to prevent adding unnecessary attributes to the element)
      delete attrs.disabledReason;
      return [
        undefined,
        {
          disabledReason,
        },
      ];
    }
  });

  // 3. Register a custom render wrapper for '@fastkit/vue-action'
  registerActionableRenderWrapper((customProps, currentNode) => {
    const { disabledReason } = customProps;
    const disabledReasonInput =
      typeof disabledReason === 'string' || typeof disabledReason === 'function'
        ? { reason: disabledReason }
        : disabledReason;

    if (disabledReasonInput) {
      return (
        <VDisabledReason {...disabledReasonInput}>{currentNode}</VDisabledReason>
      );
    }
    return currentNode;
  });
  ```

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.16.0
  - @fastkit/helpers@0.15.0

## 0.3.20

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.13

## 0.3.19

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.12

## 0.3.18

### Patch Changes

- **Fixed**: Warning shown when slot functions were executed outside of their rendering scope.

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.11

## 0.3.17

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.10

## 0.3.16

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.9

## 0.3.15

### Patch Changes

- Updated dependencies.

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.8

## 0.3.14

### Patch Changes

- Updated dependencies only.

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.7

## 0.3.13

### Patch Changes

- Added provisional support for cases where the href cannot be obtained when used in conjunction with nuxt-i18n. This will be removed once it is improved in nuxt-i18n.

## 0.3.12

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.6

## 0.3.11

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.5

## 0.3.10

### Patch Changes

- Modified the handler registration for Route actions to only trigger on link clicks. This change facilitates easier integration with nuxtjs/i18n.

## 0.3.9

### Patch Changes

- Added feature: Custom function for adjusting RouteLocation can now be configured from the application. This facilitates easier setup when used in conjunction with modules like nuxtjs/i18n.

## 0.3.8

### Patch Changes

- Implemented functionality to enable setting up Vue application context in the attribute resolution handler.

## 0.3.7

### Patch Changes

- [`d7101e2`](https://github.com/dadajam4/fastkit/commit/d7101e2a5724f8f578c253c4f98de715b0949825) Thanks [@dadajam4](https://github.com/dadajam4)! - Added a helper function registerActionableAttrsResolver to customize all action attributes in the application.

## 0.3.6

### Patch Changes

- Fixed issue where clicking using the target attribute or control keys did not behave as expected.

## 0.3.5

### Patch Changes

- Fixed an issue where the `guardInProgressClass` was not being applied to elements.

## 0.3.4

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.4

## 0.3.3

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.3

## 0.3.2

### Patch Changes

- Added a utility for splitting and retrieving Action elements and other attributes.

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.2

## 0.3.1

### Patch Changes

- Reverted the removal of the `main` field that was introduced in the previous release and restored support for the old `moduleResolution`.

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.1

## 0.3.0

### Minor Changes

- This release includes no functional changes, but it contains the following important updates:
  - Now adheres to ES Modules and the latest TypeScript standards, and the output for the `main` field and `typesVersions` is no longer generated.

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.15.0

## 0.2.22

### Patch Changes

- Added a method to set the default value for the actionable class name at the application level.

## 0.2.21

### Patch Changes

- Refactored internal implementation due to a review of ESLint rules, with no changes to the specifications.

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.17

## 0.2.20

### Patch Changes

- Fixed cases where referencing the Vue Router instance on click was not possible. This was caused by timing issues with the internal invocation of `useRouter`.

## 0.2.19

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.16

## 0.2.18

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.15

## 0.2.17

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.14

## 0.2.16

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.13

## 0.2.15

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.12

## 0.2.14

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.11

## 0.2.13

### Patch Changes

- Improved behavior: Empty strings passed to boolean LIKE attributes will now be normalized to `true`. This addresses previous issues where attribute values could unexpectedly deviate from the expected outcome, especially when creating custom components that wrap the `VAction` component.

## 0.2.12

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.10

## 0.2.11

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.9

## 0.2.10

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.8

## 0.2.9

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.7

## 0.2.8

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.6

## 0.2.7

### Patch Changes

- [#138](https://github.com/dadajam4/fastkit/pull/138) [`811800c`](https://github.com/dadajam4/fastkit/commit/811800c8aec5dc1236a887e35aa846560b8c40f7) Thanks [@dadajam4](https://github.com/dadajam4)! - - Action guards can now be set.
  - Relative paths can now be specified as location paths.
- Updated dependencies [[`811800c`](https://github.com/dadajam4/fastkit/commit/811800c8aec5dc1236a887e35aa846560b8c40f7)]:
  - @fastkit/vue-utils@0.14.5

## 0.2.6

### Patch Changes

- Updated dependencies [[`25885d2`](https://github.com/dadajam4/fastkit/commit/25885d2139c445478ce9aa7ff03539398f28cd55)]:
  - @fastkit/vue-utils@0.14.4

## 0.2.5

### Patch Changes

- [#122](https://github.com/dadajam4/fastkit/pull/122) [`d0c96fa`](https://github.com/dadajam4/fastkit/commit/d0c96faf96b6c91bcb8bc0b1ca9d22fc8ede303e) Thanks [@dadajam4](https://github.com/dadajam4)! - Update major and non-major packages

- Updated dependencies [[`d0c96fa`](https://github.com/dadajam4/fastkit/commit/d0c96faf96b6c91bcb8bc0b1ca9d22fc8ede303e)]:
  - @fastkit/vue-utils@0.14.3

## 0.2.4

### Patch Changes

- Updated dependencies []:
  - @fastkit/vue-utils@0.14.2

## 0.2.3

### Patch Changes

- [#77](https://github.com/dadajam4/fastkit/pull/77) [`1f8ee9e`](https://github.com/dadajam4/fastkit/commit/1f8ee9e42d4a1c8e0d627a2ccad56862694781ae) Thanks [@dadajam4](https://github.com/dadajam4)! - Fixed escaping of JSDoc html tag descriptions so that documents are properly displayed.

## 0.2.2

### Patch Changes

- Updated dependencies [[`8e25df8`](https://github.com/dadajam4/fastkit/commit/8e25df840c83d63617f5f343939fc22abf06b4a0)]:
  - @fastkit/vue-utils@0.14.1

## 0.2.1

### Patch Changes

- [#49](https://github.com/dadajam4/fastkit/pull/49) [`53af680`](https://github.com/dadajam4/fastkit/commit/53af680b854d7f5f86c36f1ab51e43043f49eaa5) Thanks [@dadajam4](https://github.com/dadajam4)! - Added JSDocs and improved code hints.

## 0.2.0

### Minor Changes

- [#39](https://github.com/dadajam4/fastkit/pull/39) [`40ee82f`](https://github.com/dadajam4/fastkit/commit/40ee82f4501b88e44ad9b67918df2237298493a0) Thanks [@dadajam4](https://github.com/dadajam4)! - Updated Vue to improve type support for slots, etc.
  This improvement is based on the following Vue.js 3.3 release

  https://blog.vuejs.org/posts/vue-3-3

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
