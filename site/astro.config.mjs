// The component gallery: a Starlight site that shows every reusable piece of
// @verticopolis/components, in the same look as the player's manual and the
// engine docs. It loads the built package from ../lib (run `npm run build` at
// the repository root first), the way a consumer would: the stylesheets
// through customCss, the menu bar, painters and audio through each page's
// demos (../gallery/demos.ts). The Gallery workflow builds it and publishes
// it to GitHub Pages; GALLERY_BASE puts a pull request's preview under
// /pr-preview/pr-<number>/ (gallery-preview.yml), and the live site sits at
// the root.
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import starlight from "@astrojs/starlight";
import { SCHEME_BOOT, SITE_ORIGIN, sidebar } from "./site.mjs";
import { DESCRIPTION, SHARE_HEAD, STRUCTURED_DATA, previewHead } from "./head.mjs";

const base = process.env.GALLERY_BASE || "/";

export default defineConfig({
  site: SITE_ORIGIN,
  base,
  // The demos import ../lib and ../gallery, outside the site's own folder.
  vite: { server: { fs: { allow: [".."] } } },
  integrations: [
    // Starlight adds its own site map when the config has none. This one leaves
    // out the pages the demos show in a frame, which carry a noindex.
    sitemap({ filter: (page) => !new URL(page).pathname.startsWith(`${base}frames/`) }),
    starlight({
      title: "Verticopolis components",
      description: DESCRIPTION,
      logo: { src: "../assets/app-icon/pwa-192x192.png", alt: "Verticopolis" },
      favicon: "/favicon.png",
      components: { Header: "./src/components/Header.astro", Footer: "./src/components/Footer.astro" },
      // The pages hold one demo each and no headings to list.
      tableOfContents: false,
      // Starlight's CSS sits in its `starlight` layer; the package's sits in
      // `vc`, declared after it here so the game's look wins (README,
      // styles/starlight.css). The scheme script runs before paint, so a page
      // opens in the scheme picked last. Every page carries the structured
      // data and the share picture, and a pull request's preview asks not to
      // be listed (head.mjs).
      head: [
        { tag: "style", content: "@layer starlight, vc;" },
        { tag: "script", content: SCHEME_BOOT },
        { tag: "script", attrs: { type: "application/ld+json" }, content: JSON.stringify(STRUCTURED_DATA) },
        ...SHARE_HEAD,
        ...previewHead(base),
      ],
      customCss: [
        "../lib/styles/starlight.css",
        "../lib/styles/retro-components.css",
        "../lib/styles/menu-bar.css",
        "../lib/styles/game/dialogs.css",
        "../lib/styles/game/launch-fireworks.css",
        "../lib/styles/game/tools-stage.css",
        "../lib/styles/game/desk.css",
        "../lib/styles/schemes/skyline.css",
        "../lib/styles/schemes/high-contrast.css",
        "./src/styles/gallery.css",
      ],
      sidebar,
    }),
  ],
});
