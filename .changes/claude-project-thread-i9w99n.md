---
package: minor
---
- `render/roomSheet` lets a game draw its settled rooms from its own image
  sheet (`setRoomSheet`): a room the sheet claims draws from its pages, a
  claimed room with no frame draws a loud placeholder, and every other room
  draws as before. With nothing registered nothing changes.
- `render/pixelSprites/cast` holds the cast, the staff and `LOOKS` (moved out of
  `render/pixelSprites/people`, which keeps the drawing) and adds `setCast`, which
  dresses every figure in a game's own clothes. Looks gain `fedora`, `bowler`,
  `cloche` and `newsboy` hats (`hat`, `hatBand`), `longSkirt`, `coat`, `apron`,
  a `newspaper` to carry, and a vacuum bag in the carry color.
