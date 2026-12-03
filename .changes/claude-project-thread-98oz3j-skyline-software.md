---
package: patch
---
- The city behind the lot draws plainer without a graphics card (software
  WebGL such as SwiftShader or llvmpipe, or the Canvas 2D fallback): no haze
  band and no window grids, the layers that cost the most fill there. A
  graphics card keeps the whole city. `render/excalibur/softwareRenderer`
  tells the two apart.
