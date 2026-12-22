import { afterEach, describe, expect, it, vi } from "vitest";
import { TowerEngine } from "./TowerEngine";

// The constructor binds the scene to the render model's catalog; this test
// only reads the frame wiring, so it needs no catalog.
vi.mock("./towerScene", async (orig) => ({
  ...(await orig<typeof import("./towerScene")>()),
  bindSceneWorld: vi.fn(),
}));

// happy-dom has no canvas: getContext answers with a stand-in that takes every
// call, WebGL creation fails and Excalibur falls back to Canvas2D (as in
// engineTeardown.test.ts).
const anything: unknown = new Proxy(function () {}, {
  get: (_t, key) => (key === Symbol.toPrimitive ? () => 0 : anything),
  apply: () => anything,
});
const realGetContext = HTMLCanvasElement.prototype.getContext;

afterEach(() => {
  HTMLCanvasElement.prototype.getContext = realGetContext;
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe("TowerEngine's frame time", () => {
  it("hands the host a slow frame's real length where Excalibur clamped it to 1 ms", () => {
    (HTMLCanvasElement.prototype as { getContext: unknown }).getContext = (kind: string) =>
      kind === "webgl2" ? null : anything;
    const canvas = document.createElement("canvas");
    document.body.appendChild(canvas);
    const tick = vi.spyOn(TowerEngine.prototype as unknown as { tick(ms: number): void }, "tick");
    tick.mockImplementation(() => {});
    const tower = new TowerEngine(canvas, {} as never);
    const scene = tower.engine.currentScene;
    let page = 1000;
    vi.spyOn(performance, "now").mockImplementation(() => page);

    scene.onPostUpdate!(tower.engine, 16); // a normal frame keeps Excalibur's time
    page += 500;
    scene.onPostUpdate!(tower.engine, 1); // Excalibur's clamp: a 500 ms frame reads as 1 ms
    expect(tick.mock.calls.map(([ms]) => ms)).toEqual([16, 500]);
    tower.engine.dispose();
  });
});
