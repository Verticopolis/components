/**
 * The frame rate limit (the player's Settings > Graphics choice) as
 * Excalibur engine options: its clock skips a frame that comes sooner than
 * `1000 / maxFps` ms after the last one it ran. No limit (absent, 0 or not a
 * positive number) leaves Excalibur's default, the display's own rate.
 */
export function frameCapOptions(maxFps: number | undefined): { readonly maxFps?: number } {
  return maxFps !== undefined && Number.isFinite(maxFps) && maxFps > 0 ? { maxFps } : {};
}
