---
package: patch
---
- Tower: when the host lets the armed tool take a shaft's handle (`handleBeatsTool`), a press anywhere on the floor just past the shaft's end, as wide as the shaft, takes the handle, as a press on the box or pit art already did. A near miss above the small box no longer starts a new shaft. `ShaftHandle` gains `reach`, and `handleAt` takes an optional `"reach"` area. A plain click (no armed tool) still takes only the art's hit box, so the room on that floor stays easy to select.
