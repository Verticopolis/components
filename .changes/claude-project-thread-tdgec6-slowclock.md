---
package: minor
---
- `render/excalibur/TowerEngine` hands `onUpdate`, the crowd and the decorations each slow frame's real length. Excalibur's clock counts a frame over 200 ms as 1 ms, so a game drawing below about 5 frames a second all but stopped its clock; such a frame now counts for its real length, up to one second. `render/excalibur/frameCap` adds `FrameTime`, which works that out, and its constants. Every other frame keeps Excalibur's time, a stepped `TestClock` included.
