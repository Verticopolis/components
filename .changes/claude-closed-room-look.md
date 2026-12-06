---
package: minor
---
- The render model's `UnitState` gains `"closed"`: a room the game has closed
  for a while (engine 1.66.0's `Simulation::close_room`). It keeps its tenant
  but holds nobody, and draws as its tenanted look with no one in it, behind
  an opaque blue tarp (a shade darker at night) with a strip of caution tape
  sagging across. The room under the tarp draws still, so the atlas bakes a
  closed room of any kind as one flat frame per signature with no
  `away`/`home` split, chain, overlay or cycle, and `lookupRoom` names that
  frame (docs/atlas.md). A closed parking space never draws the dead-parking
  mark.
- `pixelSprites/layers` exports `withoutLayers`, which runs a draw with the
  depth-layer marks muted.
