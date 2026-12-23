---
package: patch
---

- `styles/game/topbar.css`: the desktop top bar's 11px labels keep the 9px labels' line height, so the bar is back to its height before 3.13.1. The extra 2px had pushed a desktop Tools window that just fit in one column of compact rows into two columns.
