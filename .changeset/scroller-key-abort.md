---
'@fastkit/scroller': patch
---

A smooth scroll started with the keyboard no longer stops partway

Releasing any key aborted the scroll, so one started by pressing Enter on a link
or button stopped as soon as Enter was released. Now only the keys that scroll
the page (Space, Page Up / Down, Home / End and the arrow keys) abort it, and they
do so when pressed rather than when released. Keys pressed in an `<input>`,
`<textarea>`, `<select>` or editable content are ignored.
