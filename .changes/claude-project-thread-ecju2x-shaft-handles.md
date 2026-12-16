---
package: minor
---
- `TowerEngine.shaftHandles` (off by default) draws a machine room box above
  every elevator shaft and a buffer pit below it. Dragging either one grows or
  shrinks that shaft, and a click adds one floor, with no need to select the
  shaft first. The handle under the mouse brightens and shows the up-down
  resize pointer, and the box's lamp glows while a car of the shaft moves.
  A press the game classifies as an action (an armed build or bulldoze tool)
  goes to the tool, not the handle.
  While it is on, the selected elevator's small extend arrows are not drawn.
- `onExtendTo` gets the shaft's id as a third argument, for the arrows and
  the handles alike.
