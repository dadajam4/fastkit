---
'@fastkit/vui': minor
---

Call `onClick` on link components that have `target` or are clicked with a modifier key

`VButton`, `VCard`, `VListTile`, `VChip`, `VAvatar` and `VLink` silently skipped
`onClick` when they had `href` or `to` and the link had `target`, or was clicked
with Ctrl, Meta, Shift or Alt. It is now called. The browser still handles the
navigation, and `guard` is still not called in these cases.

**Check your code.** If one of these has both `target` and `onClick`, `onClick`
now runs on a normal click too. To keep the new tab from opening, call
`event.preventDefault()` in `onClick`.
