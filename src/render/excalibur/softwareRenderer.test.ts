import { describe, it, expect } from "vitest";
import * as ex from "excalibur";
import { drawsInSoftware, isSoftwareRendererName } from "./softwareRenderer";

/** A WebGL context that names its renderer `renderer`, through the debug
 *  extension when `unmasked` and through RENDERER otherwise. */
function webgl(renderer: string, unmasked: boolean): ex.ExcaliburGraphicsContext {
  const context = Object.create(ex.ExcaliburGraphicsContextWebGL.prototype) as { __gl: unknown };
  const info = { UNMASKED_RENDERER_WEBGL: 0x9246 };
  context.__gl = {
    RENDERER: 0x1f01,
    getExtension: (name: string) => (unmasked && name === "WEBGL_debug_renderer_info" ? info : null),
    getParameter: (p: number) => (p === (unmasked ? 0x9246 : 0x1f01) ? renderer : "WebKit WebGL"),
  };
  return context as unknown as ex.ExcaliburGraphicsContext;
}

describe("softwareRenderer", () => {
  it("names the renderers that run on the processor", () => {
    for (const name of [
      "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)",
      "llvmpipe (LLVM 15.0.7, 256 bits)",
      "softpipe",
      "Google SwiftShader",
      "ANGLE (Microsoft, Microsoft Basic Render Driver Direct3D11 vs_5_0 ps_5_0, D3D11)",
    ])
      expect(isSoftwareRendererName(name)).toBe(true);
    for (const name of [
      "ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)",
      "Apple M2",
      "Mali-G78",
      "Adreno (TM) 650",
      "Intel(R) UHD Graphics 620",
      "",
    ])
      expect(isSoftwareRendererName(name)).toBe(false);
  });

  it("reads the unmasked renderer when the browser offers it, and RENDERER otherwise", () => {
    expect(drawsInSoftware(webgl("llvmpipe (LLVM 15.0.7, 256 bits)", true))).toBe(true);
    expect(drawsInSoftware(webgl("Google SwiftShader", false))).toBe(true);
    expect(drawsInSoftware(webgl("Apple M2", true))).toBe(false);
    expect(drawsInSoftware(webgl("Mali-G78", false))).toBe(false);
  });

  it("counts the Canvas 2D fallback as software, and no context as not", () => {
    const canvas2d = Object.create(ex.ExcaliburGraphicsContext2DCanvas.prototype) as ex.ExcaliburGraphicsContext;
    expect(drawsInSoftware(canvas2d)).toBe(true);
    expect(drawsInSoftware(undefined)).toBe(false);
  });
});
