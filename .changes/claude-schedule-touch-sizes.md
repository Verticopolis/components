---
package: patch
---
- `styles/game/elevator-schedule.css` sits in its own `vc.windows.elevator-schedule` layer, like the other sheets a window module imports. The copy the Schedule dialog's template imports could land after the page sheets and undo the touch sizes `media-tablet-touch.css` gives the dialog (34px car chips, 40px rows, 36px hour bars in a scrolling well), so on a phone the chips shrank to 22 by 20.
