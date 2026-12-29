---
'@fastkit/vue-action': minor
---

Call `onClick` on links that have `target` or are clicked with a modifier key

With `href` or `to`, `onClick` was silently skipped when the link had `target`,
or when it was clicked with Ctrl, Meta, Shift or Alt. It is now called, like on
a plain `<a>` or a RouterLink. The browser still handles the navigation.

**Check your code.** If a link has both `target` and `onClick`, `onClick` now
runs on a normal click too. To keep the new tab from opening, call
`event.preventDefault()` in `onClick`.

`onClick` is not called when the link is disabled. `guard` is still not called in
these cases: it is async, so it cannot hold back a navigation done by the browser.
