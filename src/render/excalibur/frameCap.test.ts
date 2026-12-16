import { describe, expect, it } from "vitest";
import { frameCapOptions } from "./frameCap";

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
