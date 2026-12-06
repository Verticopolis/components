---
package: minor
---
- The render model's `UnitState` gains `"closed"`: a room the game has closed
  for a while (engine 1.66.0's `Simulation::close_room`). It keeps its tenant
  but holds nobody, and draws as its tenanted look with no one in it, behind
  an opaque blue tarp (a shade darker at night) with a strip of caution tape
  sagging across. The atlas bakes
  it as one flat frame per signature with no `away`/`home` split and no
  occupant chain, and `lookupRoom` names that frame (docs/atlas.md).
- `pixelSprites/layers` exports `withoutLayers`, which runs a draw with the
  depth-layer marks muted.
