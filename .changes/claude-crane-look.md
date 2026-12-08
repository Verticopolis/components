---
package: minor
---
- `render/sceneryLook`'s `SceneryLook` takes an optional `crane(ctx, t, lit)`
  that draws the rooftop crane in place of the tower crane, on the crane's
  base grid (`CRANE_GRID_W` by `CRANE_GRID_H`, mast at `CRANE_GRID_MAST_X`,
  all exported). With no crane in the look, the tower crane is drawn as
  before.
