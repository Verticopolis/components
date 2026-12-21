---
package: minor
---
- `render/touchBuild` routes and aims a touch build for every game that draws
  a tower: `classifyToolGesture` (pan or act, per tool, per pressing pointer,
  with `touchRole`), `isPaintKind` (floor, lobby and parking), the touch room
  lift (`touchLiftFloors`, `startRoomAim`, `moveRoomAim`: 46 screen px, one or
  two floors, latched once the drag is deliberate) and the sky bridge's second
  tap (`secondTapLays`). `render/touchBuildVectors` holds the shared cases a
  game runs through its own input wiring.
- The tower ends an open press as a cancel when the window loses focus or the
  page hides, so a release the canvas never hears places, bulldozes or taps
  nothing.
