---
package: patch
---
- The skyline's window textures are ready before the first draw, so the
  windows show on the same frame as the city instead of popping in a few
  frames later (the textures now use the canvas itself as the image rather
  than decoding a copy).
