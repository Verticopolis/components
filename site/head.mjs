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

/** The share picture's address, on the live site even in a preview. */
export const SHARE_CARD = `${SITE}/share-card.png`;

/**
 * The share picture's tags, for a link posted on a social site or in a chat.
 * It is drawn in the look of the help site's cards (site/public/share-card.png).
 */
export const SHARE_HEAD = [
  { tag: "meta", attrs: { property: "og:image", content: SHARE_CARD } },
  { tag: "meta", attrs: { property: "og:image:width", content: "1200" } },
  { tag: "meta", attrs: { property: "og:image:height", content: "630" } },
  {
    tag: "meta",
    attrs: {
      property: "og:image:alt",
      content: "Component gallery, from Verticopolis components, over an art-deco skyline at dusk.",
    },
  },
  { tag: "meta", attrs: { name: "twitter:image", content: SHARE_CARD } },
];

/**
 * Head tags for a build under `base`: a pull request's preview
 * (/pr-preview/pr-<number>/) asks search engines not to list it, since the
 * live site at the root is the one to find.
 */
export function previewHead(base = "/") {
  return base === "/" ? [] : [{ tag: "meta", attrs: { name: "robots", content: "noindex" } }];
}
