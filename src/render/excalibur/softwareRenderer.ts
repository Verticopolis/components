/**
 * Whether the game draws without a graphics card. Then the browser runs
 * WebGL on the processor (SwiftShader, llvmpipe and the like), or Excalibur
 * has fallen back to a Canvas 2D context, and every filled pixel costs real
 * frame time. Scenery that only adds atmosphere drops its most costly layers
 * there (owner, 2026-12-03).
 */
import * as ex from "excalibur";

/** Renderer names of WebGL implementations that run on the processor. */
const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|software|basic render/i;

/** True when `renderer` names a WebGL implementation without a graphics card. */
export function isSoftwareRendererName(renderer: string): boolean {
  return SOFTWARE_RENDERER.test(renderer);
}

/** The name the browser gives its WebGL renderer, unmasked where it allows. */
function rendererName(gl: WebGLRenderingContext | WebGL2RenderingContext): string {
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const name: unknown = gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
  return typeof name === "string" ? name : "";
}

/** True when `context` draws without a graphics card: a Canvas 2D fallback,
 *  or WebGL whose renderer runs on the processor. */
export function drawsInSoftware(context: ex.ExcaliburGraphicsContext | undefined): boolean {
  if (context instanceof ex.ExcaliburGraphicsContext2DCanvas) return true;
  if (context instanceof ex.ExcaliburGraphicsContextWebGL) return isSoftwareRendererName(rendererName(context.__gl));
  return false;
}
