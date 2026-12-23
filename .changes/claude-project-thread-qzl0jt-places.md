---
package: patch
---
- `ui/desk/deskManager`: the desk keeps a saved place only for a window the player moved or sized. A window still where the desk's own layout put it keeps none, so the next visit lays it out for that desk's size; before, a visit on a smaller screen opened it at the larger screen's place, as if the player had put it there. Arrange Windows clears every saved place.
