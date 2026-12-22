/**
 * The frame rate limit (the player's Settings > Graphics choice) as
 * Excalibur engine options: its clock skips a frame that comes sooner than
 * `1000 / maxFps` ms after the last one it ran. No limit (absent, 0 or not a
 * positive number) leaves Excalibur's default, the display's own rate.
 */
export function frameCapOptions(maxFps: number | undefined): { readonly maxFps?: number } {
  return maxFps !== undefined && Number.isFinite(maxFps) && maxFps > 0 ? { maxFps } : {};
}

/** The elapsed time Excalibur's clock hands on for a frame it clamped. */
export const CLAMPED_ELAPSED_MS = 1;
/** Excalibur's clock clamps any frame that took longer than this. */
export const CLAMP_AFTER_MS = 200;
/** The longest a slow frame counts for: one second, so a game drawing at 1
 *  frame a second or faster keeps real time, and a frame after a long stall
 *  (a hidden tab, a sleeping laptop) moves the game one second at most. */
export const MAX_FRAME_MS = 1000;

/**
 * Each frame's time for the host, on the page's clock where Excalibur's
 * clock gave up on it. Excalibur 1.0 counts any frame over 200 ms as 1 ms, so
 * below about 5 frames a second the game's clock all but stopped: a big
 * window drawn in software ran at 2 frames a second with time standing still.
 * A clamped frame now counts for its real length, up to MAX_FRAME_MS; every
 * other frame keeps Excalibur's own time, the frame rate limit's included.
 */
export class FrameTime {
  private last = Number.NaN;

  /** This frame's milliseconds, from Excalibur's `elapsed` and the page
   *  clock's `now` (`performance.now()`). */
  next(elapsed: number, now: number): number {
    const gap = now - this.last;
    this.last = now;
    return elapsed === CLAMPED_ELAPSED_MS && gap > CLAMP_AFTER_MS ? Math.min(gap, MAX_FRAME_MS) : elapsed;
  }
}
