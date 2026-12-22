---
package: minor
---
- Desk windows: a desk that changes size (leaving or entering full screen) lays each window still at the desk's own place out afresh for the new size, so the windows share a smaller desk as on a fresh one and come back to the larger layout, sizes included. A window the player moved or sized keeps its title bar where it was: a shorter desk shortens it from its foot, and growing back gives its size back.
- `DeskManager.refit()` runs that fit on demand, for a page whose layout depends on a window's measured size (a strip that wraps), and `DeskWindow.home()` gives the place a window belongs at: its mover's spot and the size it was last given.
