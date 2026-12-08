---
package: minor
---
- `render/sceneryLook` exports `setSceneryLook`, `sceneryLook` and the
  `SceneryLook`, `CityPart` and `CityRect` types: a game may set the sky's
  color for the hour, the clouds' fill for the weather and draw the city's
  buildings from pieces of its own pictures. With none registered, nothing
  draws differently.
- A palette tool may carry a `swatchImage` (an image URL) drawn over its
  swatch color with crisp pixels.
