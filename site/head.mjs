// What the gallery's pages tell search engines: the description, the
// structured data and the noindex a pull request's preview carries.
// astro.config.mjs puts them in every page's head.

const SITE = "https://components.verticopolis.com";
const GAME = "https://verticopolis.com/";

/** The site's description, for search results and the structured data. */
export const DESCRIPTION =
  "Every reusable piece of @verticopolis/components: windows, buttons, wells, the menu bar, message boxes, the desk, icons, sounds, the tower's lobbies, stairs, elevators and rooms.";

/**
 * The structured data every page carries: this site, published by the studio
 * and about the game, under the ids the game's own page and the other
 * Verticopolis sites use, so search engines tie them together.
 */
export const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE}/#site`,
      name: "Verticopolis components",
      url: `${SITE}/`,
      description: DESCRIPTION,
      inLanguage: "en",
      publisher: { "@id": "https://gumlark.com/#studio" },
      about: { "@id": `${GAME}#game` },
    },
    { "@type": "Organization", "@id": "https://gumlark.com/#studio", name: "Gumlark", url: "https://gumlark.com/" },
    { "@type": "VideoGame", "@id": `${GAME}#game`, name: "Verticopolis", url: GAME },
  ],
};

/**
 * Head tags for a build under `base`: a pull request's preview
 * (/pr-preview/pr-<number>/) asks search engines not to list it, since the
 * live site at the root is the one to find.
 */
export function previewHead(base = "/") {
  return base === "/" ? [] : [{ tag: "meta", attrs: { name: "robots", content: "noindex" } }];
}
