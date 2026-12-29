# @fastkit/vui-wysiwyg

## 8.4.2

### Patch Changes

- [#332](https://github.com/dadajam4/fastkit/pull/332) [`3763a46`](https://github.com/dadajam4/fastkit/commit/3763a468353c943f2ae2360b3b8baf9cd6ca6b15) Thanks [@dadajam4](https://github.com/dadajam4)! - Publish from GitHub Actions through npm trusted publishing

  **No functional change.** Releases are now authenticated by the GitHub Actions
  workflow that builds them instead of a long-lived npm token. Every package is
  released once so that npm can validate its new configuration.

- Updated dependencies [[`3763a46`](https://github.com/dadajam4/fastkit/commit/3763a468353c943f2ae2360b3b8baf9cd6ca6b15)]:
  - @fastkit/vue-form-control@1.1.1
  - @fastkit/vue-utils@1.0.1

## 8.4.1

### Patch Changes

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

- Updated dependencies [[`f54f7af`](https://github.com/dadajam4/fastkit/commit/f54f7af8bd3817fef668136bae2849f27fae3908), [`f54f7af`](https://github.com/dadajam4/fastkit/commit/f54f7af8bd3817fef668136bae2849f27fae3908)]:
  - @fastkit/vue-form-control@1.1.0

## 8.4.0

### Minor Changes

- [#249](https://github.com/dadajam4/fastkit/pull/249) [`c777724`](https://github.com/dadajam4/fastkit/commit/c77772464f410be42b195bef8fd7b2b7f8681b25) Thanks [@dadajam4](https://github.com/dadajam4)! - Declare `@fastkit/vue-form-control` and `@fastkit/vue-utils`, which the published declarations reference.

  `VWysiwygEditor`'s props spread `createFormNodeWrapperProps()`, so `FormNodeControl` and friends reach the emitted `.d.mts` as inline `import()` types — 41 references to one package and 11 to the other. Neither was declared anywhere: the assumption was that they resolve through the required `@fastkit/vui` peer, which depends on both.

  They do not. A declaration file's reference is resolved by the consumer's type checker starting from _this_ package's directory, and pnpm does not make a dependency's own dependencies reachable from there. The result was 25 `TS2307` inside `@fastkit/vui-wysiwyg/dist/vui-wysiwyg.d.mts` for any consumer with `skipLibCheck: false`, and silently unchecked members for everyone else.

  **Nothing is asked of consumers.** Both are declared as `dependencies`, so they arrive with `@fastkit/vui-wysiwyg` under every package manager — and they are already present anyway, since `@fastkit/vui` depends on them. A peer would have forced the requirement outward for no reason: the reference is type-only, and the runtime bundle imports `@fastkit/vui` and nothing else, so there is no runtime identity that needs a single resolver.

  Released as a minor rather than a patch because members of those types were unchecked and now are checked; code that relied on the laxity will start reporting errors.

  The `@fastkit/vui` peer range also moves from `workspace:^` to an explicit `^1.7.0`, per [docs/dependency-management.md](https://github.com/dadajam4/fastkit/blob/main/docs/dependency-management.md). That is strictly looser than what `workspace:^` published, so nothing breaks.

## 8.3.7

### Patch Changes

- [#206](https://github.com/dadajam4/fastkit/pull/206) [`14007dd`](https://github.com/dadajam4/fastkit/commit/14007dd20275df8e2ffff38ed3dd9a43f017b9c9) Thanks [@dadajam4](https://github.com/dadajam4)! - Stop registering `underline` and `link` twice on tiptap 3.

  tiptap 3 moved `Underline` and `Link` into `StarterKit`, so both were registered
  a second time by `WysiwygFormatUnderlineTool` / `WysiwygLinkTool`. tiptap logged
  `Duplicate extension names found: ['underline']` and silently kept only one of
  the two registrations — dropping the options object passed to the tool when the
  tool's registration was the one discarded.

  Both are now disabled in `StarterKit.configure`, matching what was already done
  for `bold`, `bulletList`, `italic`, `orderedList` and `undoRedo`: the tool is the
  single source for the extension, and the tool is what carries the user's options.

  Migration: `underline` and `link` are no longer enabled implicitly. This restores
  the behaviour of the tiptap 2 era, where `StarterKit` shipped neither. If an
  editor relied on `StarterKit` providing them without registering the matching
  tool, `<u>` and `<a>` are now stripped when content is loaded. Add
  `WysiwygFormatUnderlineTool` / `WysiwygLinkTool` to the editor's tools, or
  register the extension explicitly through the `extensions` prop.

## 8.3.6

### Patch Changes

- [#202](https://github.com/dadajam4/fastkit/pull/202) [`71bba8f`](https://github.com/dadajam4/fastkit/commit/71bba8fdfb1dbaeb0f337814c0f067402f294cb5) Thanks [@dadajam4](https://github.com/dadajam4)! - Drop an unnecessary `as any` on the resolved toolbar icon name.

  A tool's `icon` may be a function returning `IconName | (() => VNodeChild) | undefined`. The `typeof _child === 'function'` check already narrows that to `IconName | undefined` in the `else` branch, so the assignment needed no cast — it just turned off checking on the one line where a tool's icon name is decided at runtime.

  No behaviour change; the value was always an `IconName`.

## 8.3.5

### Patch Changes

- [#178](https://github.com/dadajam4/fastkit/pull/178) [`b1feb84`](https://github.com/dadajam4/fastkit/commit/b1feb84f16f5a03c105f85f38cc246fc35561861) Thanks [@dadajam4](https://github.com/dadajam4)! - Emit the vendor prefixes the supported browsers still need.

  No build target was declared anywhere, so tsdown applied no syntax lowering and lightningcss added no prefixes. The published stylesheets shipped bare `user-select`, which Safari ignores without `-webkit-`, along with `text-fill-color`, `text-size-adjust` and `text-decoration`. Consumers only got working output when their own bundler happened to re-process the CSS with a suitable target — an implicit dependency on someone else's default.

  `plugboy.project.ts` now declares one browser support policy for every workspace: Baseline "widely available" as of two years ago, resolved with `browserslist "baseline 2024"` (chrome130 / edge130 / firefox132 / safari18.2 / ios18.2), plus `node22.12`. `css.target` inherits it, so syntax lowering and prefixing always agree with the same list, and the policy is reviewed and bumped on a schedule rather than hardcoded per stylesheet.

  Only these five packages ship CSS that changes; every package's JavaScript output is byte-identical, since the syntax in use is already supported by the declared targets.

## 8.3.4

### Patch Changes

- [#175](https://github.com/dadajam4/fastkit/pull/175) [`05d8bb4`](https://github.com/dadajam4/fastkit/commit/05d8bb4385811b677e323d2137a6d0e8a65186c5) Thanks [@dadajam4](https://github.com/dadajam4)! - Generate a stable entry order in `exposeEntries()`.

  `glob` makes no ordering guarantee, and the insertion order of the entries `exposeEntries()` builds becomes the key order of the generated `exports` and `typesVersions`. The result was that building the same sources rewrote the workspace's `package.json` on an arbitrary subset of builds — over seven runs of this repo it flipped back and forth between two orderings, leaving a dirty working tree roughly every other build. The glob result is now sorted, so the generated key order is fixed.

  `@fastkit/vui-wysiwyg` is the only workspace using `exposeEntries()`; its `package.json` is committed in the new sorted order and no longer changes when it is rebuilt.

- [#175](https://github.com/dadajam4/fastkit/pull/175) [`05d8bb4`](https://github.com/dadajam4/fastkit/commit/05d8bb4385811b677e323d2137a6d0e8a65186c5) Thanks [@dadajam4](https://github.com/dadajam4)! - Emit Sass stylesheets in a deterministic order.

  `rollup-plugin-sass` appends each stylesheet to a flat array from its `transform` hook and joins that array as-is. rolldown runs `transform` concurrently, so the array ended up in whatever order the transforms happened to finish, and building the same sources twice produced CSS with the rule blocks in a different order — which matters, because that order is the cascade order. Building this repo three times produced three different `vui.css` files.

  The plugin now joins the collected entries in the bundle's module execution order, which is already stable. Every stylesheet is a module in the graph, so the order is fully determined; anything the graph does not account for keeps its collected order, after the entries that could be placed.

  No rules are added, removed or rewritten — only reordered. This was verified during the build for all five affected packages: the byte length is unchanged and the set of rule blocks is an exact permutation of the previous output. The patch bumps for the CSS-emitting packages are there because their published `.css` changes order.

## 8.3.3

### Patch Changes

- [#167](https://github.com/dadajam4/fastkit/pull/167) [`edd4249`](https://github.com/dadajam4/fastkit/commit/edd4249e45ebdf39e6f3563a60c1b1c08aef8ea7) Thanks [@dadajam4](https://github.com/dadajam4)! - Reference `@fastkit/vue-form-control` / `@fastkit/vue-utils` types instead of inlining them into the published `.d.ts`. `VWysiwygEditor` spreads `createFormNodeWrapperProps()` (re-exported by `@fastkit/vui`), which previously caused TypeScript to bake **copies** of those form-control declarations into `vui-wysiwyg.d.mts`. Because classes like `FormNodeControl` carry `protected` members and are compared nominally, the inlined copy did not match a consumer's real `@fastkit/vue-form-control` type, so bridging the two (e.g. passing a `VWysiwygEditorAPI` form node to a `@fastkit/vue-form-control` API) raised a spurious `TS2322`. The types are now emitted as `import('@fastkit/vue-form-control')` references and resolve through the required `@fastkit/vui` peer, so they share one identity with the consumer's copy. No new dependencies are required (this is a build-only change; the packages already arrive via `@fastkit/vui`).

## 8.3.2

### Patch Changes

- [#166](https://github.com/dadajam4/fastkit/pull/166) [`88d561b`](https://github.com/dadajam4/fastkit/commit/88d561be563b26a9b1347f97b3eb9c21a3ef8730) Thanks [@dadajam4](https://github.com/dadajam4)! - Fix peer dependency ranges that had drifted behind the versions actually built against.

  - `vue-router`: widen the peer range from `^4.4.0` to `^4.4.0 || ^5.0.0` across the packages that declare it. Development moved to `vue-router@5.1.0`, but the peer range still only allowed the v4 major, which excluded v5 for consumers and pulled a stale `vue-router@4.6.4` into the lockfile via `@fastkit/vui-wysiwyg`. Both majors are now supported.
  - `@unhead/vue` (`@fastkit/vue-color-scheme`): bump the peer range from `^1.8.0` to `^3.0.0` to match the `3.1.3` version used in development. The previous range was two majors behind and emitted spurious peer warnings.

## 8.3.1

### Patch Changes

- [`dbc6fd1`](https://github.com/dadajam4/fastkit/commit/dbc6fd13195bed3206dbe1f28898ceef47fe2d75) Thanks [@dadajam4](https://github.com/dadajam4)! - Bump dependencies to their latest compatible versions:

  - `@fastkit/eslint-config`: typescript-eslint 8.62.0
  - `@fastkit/vui-wysiwyg`: @tiptap/\* 3.27.1
  - `@fastkit/plugboy`: tsdown / @tsdown/css 0.22.3
  - `@fastkit/plugboy-vue-jsx-plugin`: unplugin-vue-jsx 0.10.0

- [`d63b1af`](https://github.com/dadajam4/fastkit/commit/d63b1af8bf1bb131590ff540af82428cc60aeb7e) Thanks [@dadajam4](https://github.com/dadajam4)! - Strip the dangling `//# sourceMappingURL=*.d.mts.map` comment from emitted declaration files.

  tsdown (rolldown) appends this comment to every `.d.(m)ts` it emits but does not emit the referenced declaration map, so consumers' editors/build tools fail to resolve it. plugboy now removes the comment during build — but only when the referenced map is genuinely absent, so it becomes a no-op automatically if a future tsdown starts emitting real declaration maps.

  Every package in this monorepo is built by plugboy, so this patch re-publishes them all with declaration files that no longer point at a missing map.

## 8.3.0

### Minor Changes

- [`b824e71`](https://github.com/dadajam4/fastkit/commit/b824e7136b57649d7958e257c21e8704267380e6) Thanks [@dadajam4](https://github.com/dadajam4)! - Release due to package bundler change. No functional changes included.

- Release accompanying the plugboy bundler migration (tsup → tsdown).

  No API changes are intended for this package. The minor bump exists because the package is rebuilt with the new bundler (tsdown / rolldown), and is published together so any incidental output differences are versioned explicitly.

### Patch Changes

- [`25602cb`](https://github.com/dadajam4/fastkit/commit/25602cbe1493cbeb10456b8b0e7680983d9e2ed7) Thanks [@dadajam4](https://github.com/dadajam4)! - Update dependencies and apply the associated fixes.

## 8.3.0-next.1

### Patch Changes

- Update dependencies and apply the associated fixes.

## 8.3.0-next.0

### Minor Changes

- Release due to package bundler change. No functional changes included.

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@1.4.0-next.0

## 8.2.0

### Minor Changes

- Updated native event types such as PointerEvent to align with changes in Vue 3.5.

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@1.2.0

## 8.1.0

### Minor Changes

- Updated major dependencies.

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@1.1.0

## 8.0.0

### Patch Changes

- Updated dependencies [[`2a9ac68`](https://github.com/dadajam4/fastkit/commit/2a9ac68653d4335d761d958a4061098218faaa0e)]:
  - @fastkit/vui@1.0.0

## 8.0.0-next.0

### Patch Changes

- Updated dependencies [[`c650b4a`](https://github.com/dadajam4/fastkit/commit/c650b4a3813c891b5e21c6dd68cac981ac01d465)]:
  - @fastkit/vui@1.0.0-next.0

## 7.1.6

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.20.6

## 7.1.5

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.20.5

## 7.1.4

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.20.4

## 7.1.3

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.20.3

## 7.1.2

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.20.2

## 7.1.1

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.20.1

## 7.1.0

### Minor Changes

- Updated dependencies []:
  - @fastkit/vui@0.20.0

## 7.0.57

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.56

## 7.0.56

### Patch Changes

- **Fixed**: Warning shown when slot functions were executed outside of their rendering scope.

- Updated dependencies []:
  - @fastkit/vui@0.19.55

## 7.0.55

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.54

## 7.0.54

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.53

## 7.0.53

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.52

## 7.0.52

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.51

## 7.0.51

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.50

## 7.0.50

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.49

## 7.0.49

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.48

## 7.0.48

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.47

## 7.0.47

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.46

## 7.0.46

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.45

## 7.0.45

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.44

## 7.0.44

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.43

## 7.0.43

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.42

## 7.0.42

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.41

## 7.0.41

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.40

## 7.0.40

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.39

## 7.0.39

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.38

## 7.0.38

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.37

## 7.0.37

### Patch Changes

- Dependency updates only.

- Updated dependencies []:
  - @fastkit/vui@0.19.36

## 7.0.36

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.35

## 7.0.35

### Patch Changes

- Updated dependencies.

- Updated dependencies []:
  - @fastkit/vui@0.19.34

## 7.0.34

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.33

## 7.0.33

### Patch Changes

- Updated dependencies only.

- Updated dependencies []:
  - @fastkit/vui@0.19.32

## 7.0.32

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.31

## 7.0.31

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.30

## 7.0.30

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.29

## 7.0.29

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.28

## 7.0.28

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.27

## 7.0.27

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.26

## 7.0.26

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.25

## 7.0.25

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.24

## 7.0.24

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.23

## 7.0.23

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.22

## 7.0.22

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.21

## 7.0.21

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.20

## 7.0.20

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.19

## 7.0.19

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.18

## 7.0.18

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.17

## 7.0.17

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.16

## 7.0.16

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.15

## 7.0.15

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.14

## 7.0.14

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.13

## 7.0.13

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.12

## 7.0.12

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.11

## 7.0.11

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.10

## 7.0.10

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.9

## 7.0.9

### Patch Changes

- Updated major dependencies.

- Updated dependencies []:
  - @fastkit/vui@0.19.8

## 7.0.8

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.7

## 7.0.7

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.6

## 7.0.6

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.5

## 7.0.5

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.4

## 7.0.4

### Patch Changes

- Added the `removeDefaultWrapper` option to remove the insertion of an empty tag when the input is empty. This is enabled by default.

## 7.0.3

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.3

## 7.0.2

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.2

## 7.0.1

### Patch Changes

- Reverted the removal of the `main` field that was introduced in the previous release and restored support for the old `moduleResolution`.

- Updated dependencies []:
  - @fastkit/vui@0.19.1

## 7.0.0

### Minor Changes

- This release includes no functional changes, but it contains the following important updates:
  - Now adheres to ES Modules and the latest TypeScript standards, and the output for the `main` field and `typesVersions` is no longer generated.

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.19.0

## 6.0.35

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.34

## 6.0.34

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.33

## 6.0.33

### Patch Changes

- Refactored internal implementation due to a review of ESLint rules, with no changes to the specifications.

- Updated dependencies []:
  - @fastkit/vui@0.18.32

## 6.0.32

### Patch Changes

- Exposed the API interface types that `VWysiwygEditor` exposes.

## 6.0.31

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.31

## 6.0.30

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.30

## 6.0.29

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.29

## 6.0.28

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.28

## 6.0.27

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.27

## 6.0.26

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.26

## 6.0.25

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.25

## 6.0.24

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.24

## 6.0.23

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.23

## 6.0.22

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.22

## 6.0.21

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.21

## 6.0.20

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.20

## 6.0.19

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.19

## 6.0.18

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.18

## 6.0.17

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.17

## 6.0.16

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.16

## 6.0.15

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.15

## 6.0.14

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.14

## 6.0.13

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.13

## 6.0.12

### Patch Changes

- Removed unnecessary computed instances from the internal implementation of `vue-form-control`, improving performance.

- Updated dependencies []:
  - @fastkit/vui@0.18.12

## 6.0.11

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.11

## 6.0.10

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.10

## 6.0.9

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.9

## 6.0.8

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.8

## 6.0.7

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.7

## 6.0.6

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.6

## 6.0.5

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.5

## 6.0.4

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.4

## 6.0.3

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.3

## 6.0.2

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.2

## 6.0.1

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.1

## 6.0.0

### Minor Changes

- Changed the name representation from `FormControl` to `FormNodeWrapper`. This release includes breaking changes.

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.18.0

## 5.0.0

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.17.0

## 4.0.85

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.85

## 4.0.84

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.84

## 4.0.83

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.83

## 4.0.82

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.82

## 4.0.81

### Patch Changes

- Upgraded `vue-form-control` for improved performance.

- Updated dependencies []:
  - @fastkit/vui@0.16.81

## 4.0.80

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.80

## 4.0.79

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.79

## 4.0.78

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.78

## 4.0.77

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.77

## 4.0.76

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.76

## 4.0.75

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.75

## 4.0.74

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.74

## 4.0.73

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.73

## 4.0.72

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.72

## 4.0.71

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.71

## 4.0.70

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.70

## 4.0.69

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.69

## 4.0.68

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.68

## 4.0.67

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.67

## 4.0.66

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.66

## 4.0.65

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.65

## 4.0.64

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.64

## 4.0.63

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.63

## 4.0.62

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.62

## 4.0.61

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.61

## 4.0.60

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.60

## 4.0.59

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.59

## 4.0.58

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.58

## 4.0.57

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.57

## 4.0.56

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.56

## 4.0.55

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.55

## 4.0.54

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.54

## 4.0.53

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.53

## 4.0.52

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.52

## 4.0.51

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.51

## 4.0.50

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.50

## 4.0.49

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.49

## 4.0.48

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.48

## 4.0.47

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.47

## 4.0.46

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.46

## 4.0.45

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.45

## 4.0.44

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.44

## 4.0.43

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.43

## 4.0.42

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.42

## 4.0.41

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.41

## 4.0.40

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.40

## 4.0.39

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.39

## 4.0.38

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.38

## 4.0.37

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.37

## 4.0.36

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.36

## 4.0.35

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.35

## 4.0.34

### Patch Changes

- Updated dependencies [[`811800c`](https://github.com/dadajam4/fastkit/commit/811800c8aec5dc1236a887e35aa846560b8c40f7)]:
  - @fastkit/vui@0.16.34

## 4.0.33

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.33

## 4.0.32

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.32

## 4.0.31

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.31

## 4.0.30

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.30

## 4.0.29

### Patch Changes

- [#122](https://github.com/dadajam4/fastkit/pull/122) [`d0c96fa`](https://github.com/dadajam4/fastkit/commit/d0c96faf96b6c91bcb8bc0b1ca9d22fc8ede303e) Thanks [@dadajam4](https://github.com/dadajam4)! - Update major and non-major packages

- Updated dependencies [[`d0c96fa`](https://github.com/dadajam4/fastkit/commit/d0c96faf96b6c91bcb8bc0b1ca9d22fc8ede303e)]:
  - @fastkit/vui@0.16.29

## 4.0.28

### Patch Changes

- [#120](https://github.com/dadajam4/fastkit/pull/120) [`5b881b9`](https://github.com/dadajam4/fastkit/commit/5b881b94ce1852c12cc3c8f6954564d5235cba4d) Thanks [@dadajam4](https://github.com/dadajam4)! - JSDocs were added and no-console lint improvements were made.

- Updated dependencies [[`5b881b9`](https://github.com/dadajam4/fastkit/commit/5b881b94ce1852c12cc3c8f6954564d5235cba4d)]:
  - @fastkit/vui@0.16.28

## 4.0.27

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.27

## 4.0.26

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.26

## 4.0.25

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.25

## 4.0.24

### Patch Changes

- Updated dependencies [[`1a1edf0`](https://github.com/dadajam4/fastkit/commit/1a1edf067d800500525f0832ac361b7c13e8b365)]:
  - @fastkit/vui@0.16.24

## 4.0.23

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.23

## 4.0.22

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.22

## 4.0.21

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.21

## 4.0.20

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.20

## 4.0.19

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.19

## 4.0.18

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.18

## 4.0.17

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.17

## 4.0.16

### Patch Changes

- Updated dependencies [[`da55ca8`](https://github.com/dadajam4/fastkit/commit/da55ca8725218849d65e06cade30a342ff299059)]:
  - @fastkit/vui@0.16.16

## 4.0.15

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.15

## 4.0.14

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.14

## 4.0.13

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.13

## 4.0.12

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.12

## 4.0.11

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.11

## 4.0.10

### Patch Changes

- Updated dependencies [[`6b4ebd5`](https://github.com/dadajam4/fastkit/commit/6b4ebd5422a41f2a09d8023d8f3c01a385b616de)]:
  - @fastkit/vui@0.16.10

## 4.0.9

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.9

## 4.0.8

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.8

## 4.0.7

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.7

## 4.0.6

### Patch Changes

- [#67](https://github.com/dadajam4/fastkit/pull/67) [`93488f2`](https://github.com/dadajam4/fastkit/commit/93488f21251f32ed5d577f854146815bd6307161) Thanks [@dadajam4](https://github.com/dadajam4)! - Rebuild in build dependency update.

- Updated dependencies [[`93488f2`](https://github.com/dadajam4/fastkit/commit/93488f21251f32ed5d577f854146815bd6307161)]:
  - @fastkit/vui@0.16.6

## 4.0.5

### Patch Changes

- Updated dependencies [[`49f608b`](https://github.com/dadajam4/fastkit/commit/49f608b9bba80ad081a0018941c60d6ffeddddca)]:
  - @fastkit/vui@0.16.5

## 4.0.4

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.16.4

## 4.0.3

### Patch Changes

- Updated dependencies [[`04717a8`](https://github.com/dadajam4/fastkit/commit/04717a8b395e07ae14268e2eb2f6c46db575c64d)]:
  - @fastkit/vui@0.16.3

## 4.0.2

### Patch Changes

- Updated dependencies [[`bb78094`](https://github.com/dadajam4/fastkit/commit/bb7809429fecab3e97106c111a1cb7a0c7686f3c)]:
  - @fastkit/vui@0.16.2

## 4.0.1

### Patch Changes

- Updated dependencies [[`b4f0281`](https://github.com/dadajam4/fastkit/commit/b4f0281a2a0cabbc5789f3f158462a3f3e918272)]:
  - @fastkit/vui@0.16.1

## 4.0.0

### Patch Changes

- Updated dependencies [[`326fa29`](https://github.com/dadajam4/fastkit/commit/326fa29bf34fe8501be6c5a4fa190244d1068090)]:
  - @fastkit/vui@0.16.0

## 3.0.0

### Patch Changes

- Updated dependencies [[`53af680`](https://github.com/dadajam4/fastkit/commit/53af680b854d7f5f86c36f1ab51e43043f49eaa5)]:
  - @fastkit/vui@0.15.0

## 2.0.1

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.14.1

## 2.0.0

### Minor Changes

- [#39](https://github.com/dadajam4/fastkit/pull/39) [`40ee82f`](https://github.com/dadajam4/fastkit/commit/40ee82f4501b88e44ad9b67918df2237298493a0) Thanks [@dadajam4](https://github.com/dadajam4)! - Updated Vue to improve type support for slots, etc.
  This improvement is based on the following Vue.js 3.3 release

  https://blog.vuejs.org/posts/vue-3-3

### Patch Changes

- Updated dependencies [[`40ee82f`](https://github.com/dadajam4/fastkit/commit/40ee82f4501b88e44ad9b67918df2237298493a0)]:
  - @fastkit/vui@0.14.0

## 1.1.5

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.13.6

## 1.1.4

### Patch Changes

- [#33](https://github.com/dadajam4/fastkit/pull/33) [`dc6b10a4`](https://github.com/dadajam4/fastkit/commit/dc6b10a4d3279dd24de1f7f1b5113dcec52b63ad) Thanks [@dadajam4](https://github.com/dadajam4)! - Updated build to optimize CSS layers.

- Updated dependencies [[`dc6b10a4`](https://github.com/dadajam4/fastkit/commit/dc6b10a4d3279dd24de1f7f1b5113dcec52b63ad)]:
  - @fastkit/vui@0.13.5

## 1.1.3

### Patch Changes

- Updated dependencies [[`8e04503f`](https://github.com/dadajam4/fastkit/commit/8e04503f7acb585f50ceb482af0128e2263a94f9)]:
  - @fastkit/vui@0.13.4

## 1.1.2

### Patch Changes

- Updated dependencies [[`821790ac`](https://github.com/dadajam4/fastkit/commit/821790acf74c162e584a535a7888e69bd3f1b9eb)]:
  - @fastkit/vui@0.13.3

## 1.1.1

### Patch Changes

- Updated dependencies []:
  - @fastkit/vui@0.13.2

## 1.1.0

### Minor Changes

- [#22](https://github.com/dadajam4/fastkit/pull/22) [`455140b7`](https://github.com/dadajam4/fastkit/commit/455140b77dfe37535b948b3d5e3adab2177215a6) Thanks [@dadajam4](https://github.com/dadajam4)! - Added tools for custom tags

## 1.0.1

### Patch Changes

- [#17](https://github.com/dadajam4/fastkit/pull/17) [`8bbadb71`](https://github.com/dadajam4/fastkit/commit/8bbadb7102edbc2bf89df54268c12be5435d5241) Thanks [@dadajam4](https://github.com/dadajam4)! - A text-align configuration tool has been added.

- Updated dependencies [[`8bbadb71`](https://github.com/dadajam4/fastkit/commit/8bbadb7102edbc2bf89df54268c12be5435d5241)]:
  - @fastkit/vui@0.13.1

## 1.0.0

### Minor Changes

- First Release in Repository Migration.
