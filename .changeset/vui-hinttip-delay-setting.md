---
'@fastkit/vue-form-control': patch
'@fastkit/vui': patch
---

Allow the `hinttipDelay` UI setting in `@fastkit/vui` to take effect

`FormNodeWrapper` previously filled in a default of `500` when the
`hinttipDelay` prop was omitted, so `VFormControl` never fell back to
`vui.setting('hinttipDelay')`. In addition, `mergeVuiServiceUISettings` checked
truthiness instead of nullishness and dropped `hinttipDelay: 0`.

- `@fastkit/vue-form-control`: leave `FormNodeWrapper.hinttipDelay` as
  `undefined` when the prop is not provided.
- `@fastkit/vui`: check `value != null` in `mergeVuiServiceUISettings` so `0`
  is preserved.
