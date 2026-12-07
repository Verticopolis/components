---
package: minor
---
- `windows/roomEditor` exports `roomEditorTemplate`, a room's editor card on
  the `windows/editorCard` frame: its facts, what it charges, and the buttons
  the game offers (rename, price, Set all, films, ticket price, variety,
  sell). The game words what its catalog prices.
- `windows/rungPicker` exports `rungPickerTemplate` and `syncRungSelects`, the
  price ladder's picker.
- `windows/batchPricing` and `windows/batchPricingDialog` export the Set all
  dialog (`showBatchPricingDialog`), which prices every room of a kind in a
  game's modal from the game's preview and apply.
