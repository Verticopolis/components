---
package: patch
---
- A click outside a window no longer closes it once the player has typed or
  changed something there, so the typed text isn't thrown away; the ✕, Esc
  and the way out still close it. A `displaceable` window, which holds no
  unsaved work, still closes on a click outside.
