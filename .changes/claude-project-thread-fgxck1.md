---
package: patch
---
- A room-region repaint now redraws only the rooms whose look changed since
  that region last painted, into the region's kept canvas, instead of every
  room in the region. At top speed in a big tower, where occupant counts
  change all the time, this cuts the room drawing per frame several times
  over.
- A queued repaint that finds a room changed since the scene sync that marked
  it has the next sync mark it again, so a room can no longer keep a look
  it has since left.
