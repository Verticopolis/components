---
package: patch
---
- `styles/game/desk.css`: opening the Start menu on the title screen's taskbar no longer hides the taskbar and the menu. 3.12.1's rule that lifts an open Start menu over the Getting Started card also lowered the title screen's taskbar from layer 41 to 30, under the title screen's desktop (39); that taskbar now keeps its own layer.
