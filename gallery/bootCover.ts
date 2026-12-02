/**
 * The boot cover (the sunrise a game shows while it loads: the night, the
 * stars, the sun coming up, the wordmark and the 1994 progress bar) on a page
 * of its own (site/src/pages/frames/boot-cover.astro), over the game's whole
 * stylesheet, so it fills the frame the way it fills a game's window. A game
 * writes the same pieces into its own `#boot-cover`.
 */
import { html, render } from "lit-html";
import { wordmarkTemplate } from "../lib/ui/titleScreen/titleScreen.js";

/** Draw the cover into the frame page's `#boot-cover`. */
export function mountBootCover(): void {
  const cover = document.getElementById("boot-cover");
  if (!cover) return;
  render(
    html`<div class="boot-night"></div>
      <div class="boot-stars"></div>
      <div class="boot-sun"></div>
      <div class="boot-brand">${wordmarkTemplate()}</div>
      <div class="boot-bar"><i></i></div>
      <p class="boot-loading">Still loading the tower…</p>`,
    cover,
  );
  (window as unknown as { galleryReady?: boolean }).galleryReady = true;
}
