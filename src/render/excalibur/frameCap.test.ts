import { describe, expect, it } from "vitest";
import { CLAMPED_ELAPSED_MS, FrameTime, MAX_FRAME_MS, frameCapOptions } from "./frameCap";

describe("the frame rate limit as engine options", () => {
  it("passes a positive limit to Excalibur's clock", () => {
    expect(frameCapOptions(60)).toEqual({ maxFps: 60 });
    expect(frameCapOptions(30)).toEqual({ maxFps: 30 });
  });

  it("leaves the display's own rate for no limit", () => {
    for (const none of [undefined, 0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(frameCapOptions(none)).toEqual({});
    }
  });
});

describe("each frame's time for the host", () => {
  /** Frames `gapMs` apart on the page's clock, each with Excalibur's `elapsed`. */
  function frames(gapMs: number, elapsed: number, count: number): number[] {
    const time = new FrameTime();
    const out: number[] = [];
    for (let i = 0; i < count; i++) out.push(time.next(elapsed, 1000 + i * gapMs));
    return out;
  }

  it("keeps Excalibur's own time at a normal frame rate", () => {
    expect(frames(1000 / 60, 16.6, 5)).toEqual([16.6, 16.6, 16.6, 16.6, 16.6]);
    expect(frames(1000 / 30, 33.3, 3)).toEqual([33.3, 33.3, 33.3]);
  });

  it("counts a frame Excalibur clamped for its real length, so 2 frames a second keeps real time", () => {
    // The first frame has no earlier one to measure from.
    expect(frames(500, CLAMPED_ELAPSED_MS, 4)).toEqual([CLAMPED_ELAPSED_MS, 500, 500, 500]);
    const total = frames(500, CLAMPED_ELAPSED_MS, 9).reduce((a, b) => a + b, 0);
    expect(total).toBeCloseTo(8 * 500 + CLAMPED_ELAPSED_MS);
  });

  it("counts a frame after a long stall as one second at most", () => {
    const time = new FrameTime();
    time.next(16.6, 0);
    expect(time.next(CLAMPED_ELAPSED_MS, 60_000)).toBe(MAX_FRAME_MS);
    expect(time.next(16.6, 60_016.6)).toBe(16.6);
  });

  it("leaves a short 1 ms frame alone", () => {
    const time = new FrameTime();
    time.next(16.6, 0);
    expect(time.next(CLAMPED_ELAPSED_MS, 1)).toBe(CLAMPED_ELAPSED_MS);
  });
});
