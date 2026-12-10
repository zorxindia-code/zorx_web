/**
 * Featured Work (the four homepage cards) and the project pages (/work/{slug}).
 * One list drives the homepage cards, the project pages, their order ("Next
 * project"), the sitemap and the project metadata — nothing is repeated
 * elsewhere.
 *
 * Nothing here is invented. Fields not supplied yet are null / empty:
 * - `image` null → the homepage card shows a placeholder panel with the
 *   client's own logo, faint, at the final aspect ratio.
 * - `page` set → the project has a page. Until it is `published` it exists only
 *   in non-indexable builds (local, previews), where missing fields show as
 *   marked placeholders; on the live site an unpublished page is a 404, is not
 *   linked from the homepage, and is not in the sitemap.
 */
export interface WorkImage {
  src: string;
  width: number;
  height: number;
}

/** One gallery item. Shown at its own aspect ratio (never cropped or stretched). */
export interface ProjectMedia {
  type: "image" | "video";
  /** Image file, or the video file (MP4 / WebM, muted, loops). */
  src: string;
  width: number;
  height: number;
  /** What the image shows — read by screen readers and search engines. */
  alt: string;
  /** Video only: the still shown before (and instead of) playback. */
  poster?: string;
  /** The story chapter this item belongs to (`ProjectPageContent.chapters` id).
   *  Consecutive items with the same chapter share one caption. */
  chapter?: string;
  /** Image only: a second image shown beside this one in the same frame (two
   *  equal columns) — one gallery item. Same aspect ratio as the first. */
  beside?: { src: string; width: number; height: number; alt: string };
}

/**
 * A chapter of the project's story: the caption shown beside the gallery while
 * its media is in view (desktop), or under its media (phones). Editorial copy —
 * describe only what the artwork shows; no results, figures or claims.
 */
export interface ProjectChapter {
  id: string;
  /** Small category line above the title, e.g. "Brand identity". */
  label?: string;
  title: string;
  description: string;
}

export interface ProjectPageContent {
  /** Short editorial title on the page (e.g. "BOAT"); the full `title` otherwise. */
  displayTitle?: string;
  /** Year of the project, shown as [2026]. Never filled in automatically. */
  year: string | null;
  /** One per line, e.g. "Branding", "Website". */
  services: readonly string[];
  /** About 35–60 words. */
  description: string | null;
  /** The client's live site (opens in a new tab). */
  website: string | null;
  /** Images and videos in order. The design's first item is portrait 3 : 4
   *  (export 1080 × 1440 or larger); the rest any ratio. */
  gallery: readonly ProjectMedia[];
  /** Optional story captions, keyed from `gallery[].chapter`. */
  chapters?: readonly ProjectChapter[];
  /** Colours of the layout blocks shown while the gallery is empty (non-indexable
   *  builds only). */
  placeholderColors?: readonly string[];
  /** Search / sharing overrides (defaults: title + services, the description,
   *  the first gallery image). */
  seo?: { title?: string; description?: string; image?: string };
}

export interface FeaturedProject {
  id: string;
  /** Full project name (homepage card, page title, metadata). */
  title: string;
  image: WorkImage | null;
  /** Client logo shown on the homepage placeholder while `image` is null
   *  (white on transparent); null: a plain "Coming soon" panel. */
  logo: WorkImage | null;
  /** URL segment: /work/{slug}. */
  slug: string;
  /** Live, linked and indexed only when true — and only with real content. */
  published: boolean;
  /** Last real update of the published case study (ISO date) — for the sitemap. */
  updatedAt?: string;
  /** The project page. */
  page?: ProjectPageContent;
}

export const FEATURED_WORK: readonly FeaturedProject[] = [
  {
    id: "boat",
    title: "Boat Seafood Restaurant",
    image: null,
    logo: { src: "/clients/boat.webp", width: 97, height: 105 },
    slug: "boat-seafood-restaurant",
    published: false, // no project artwork yet
    page: {
      displayTitle: "BOAT",
      // Year and services as on the approved page design (2026-11-19); website
      // supplied by ZORX (2026-11-19). Description and media still to come.
      year: "2026",
      services: ["Branding", "Website", "Graphic design", "Digital Marketing"],
      description: null,
      website: "https://boatseafood.com/",
      gallery: [],
      placeholderColors: ["#133a4f", "#78b9bf"], // the design's blocks
    },
  },
  {
    id: "yeet",
    title: "Yeet Resto Cafe",
    // Supplied mockups (2026-12-10), web copies of assets-src/mockups/YEET RESTO CAFE.
    image: { src: "/images/work/yeet-resto-cafe/01-logo.webp", width: 2000, height: 1250 },
    // cut from 01-logo.webp (its red ground removed; the logo's own colours kept)
    logo: { src: "/clients/yeet-resto-cafe.webp", width: 484, height: 240 },
    slug: "yeet-resto-cafe",
    published: true,
    page: {
      displayTitle: "YEET",
      year: "2026",
      // What the supplied mockups show ZORX made; confirm with the team.
      services: ["Branding", "Website", "Packaging", "Stationery"],
      description: null,
      website: "https://yeetresto.com/",
      // Editorial captions for the supplied mockups (draft copy, 2026-12-10).
      chapters: [
        {
          id: "identity",
          label: "Brand identity",
          title: "A bold identity, built to stand out.",
          description:
            "Chunky, playful lettering in red and white gives YEET RESTO CAFE a mark with appetite — loud, friendly and instantly recognisable.",
        },
        {
          id: "website",
          label: "Website",
          title: "Digital that feels delicious.",
          description:
            "The brand's personality carried online: a website designed for desktop and mobile, led by bold food imagery and a simple invitation — Cravings? YEET it.",
        },
        {
          id: "packaging",
          label: "Packaging",
          title: "Branding beyond the screen.",
          description:
            "On the takeaway bag the logo is joined by a set of hand-drawn food icons, so every order leaves the counter carrying the brand.",
        },
        {
          id: "business-card",
          label: "Business card",
          title: "Small details. Strong impressions.",
          description:
            "A die-cut business card that takes its shape from the logo's distinctive E — a compact, memorable piece of the identity.",
        },
        {
          id: "stationery",
          label: "Stationery",
          title: "Consistency in every detail.",
          description:
            "A clean letterhead and red envelopes carry the identity into everyday correspondence, framed by the same playful food icons.",
        },
        {
          id: "cups",
          label: "Takeaway cups",
          title: "Made to be carried.",
          description:
            "Clear drink cups printed in the brand's red: the YEET wordmark on one side, a round “100% fresh and made with pure love” badge on the other.",
        },
      ],
      gallery: [
      { type: "image", src: "/images/work/yeet-resto-cafe/01-logo.webp", width: 2000, height: 1250, alt: "Yeet Resto Cafe logo in raised red and white lettering on red", chapter: "identity" },
      { type: "image", src: "/images/work/yeet-resto-cafe/02-website-laptop.webp", width: 2000, height: 1250, alt: "Yeet Resto Cafe website home page on a laptop", chapter: "website" },
      { type: "image", src: "/images/work/yeet-resto-cafe/03-website-phone.webp", width: 2000, height: 1250, alt: "Yeet Resto Cafe website on a phone held in hand", chapter: "website" },
      { type: "image", src: "/images/work/yeet-resto-cafe/04-takeaway-bag.webp", width: 1720, height: 2000, alt: "White Yeet Resto Cafe takeaway bag with the logo and food icons", chapter: "packaging" },
      { type: "image", src: "/images/work/yeet-resto-cafe/05-business-cards.webp", width: 2000, height: 1251, alt: "Yeet Resto Cafe business cards, front and back", chapter: "business-card" },
      { type: "image", src: "/images/work/yeet-resto-cafe/06-letterhead.webp", width: 1413, height: 2000, alt: "Yeet Resto Cafe letterhead beside a burger and fries", chapter: "stationery" },
      { type: "image", src: "/images/work/yeet-resto-cafe/07-envelopes.webp", width: 2000, height: 1251, alt: "Red and yellow Yeet Resto Cafe envelopes on a red grid", chapter: "stationery" },
      { type: "image", src: "/images/work/yeet-resto-cafe/08-juice-cups.webp", width: 2000, height: 1250, alt: "Two iced drinks in clear cups printed with the Yeet logo and a “made with pure love” badge", chapter: "cups" },
      ],
    },
  },
  {
    id: "replica",
    title: "Replica Gallery",
    // Supplied mockups (2026-12-10), web copies of assets-src/mockups/REPLICA.
    image: { src: "/images/work/replica-gallery/01-noodle-replica.webp", width: 2000, height: 1250 },
    logo: { src: "/clients/replica-gallery.webp", width: 258, height: 62 },
    slug: "replica-gallery",
    published: true,
    page: {
      year: "2026",
      // What the supplied mockups show ZORX made; confirm with the team.
      services: ["Branding", "Brand applications", "Stationery", "Social media"],
      description: null,
      website: "https://replicagallery.com/",
      // Editorial captions for the supplied mockups (draft copy, 2026-12-10).
      chapters: [
        {
          id: "craft",
          label: "Brand identity",
          title: "The craft, made visible.",
          description:
            "An identity for a studio of custom-made food replicas — a confident wordmark and a plate-inspired symbol, set in a deep, appetising red.",
        },
        {
          id: "team",
          label: "Workwear",
          title: "Brand uniforms & identity",
          description:
            "The symbol and wordmark, embroidered onto aprons, polos and caps — workwear that carries the identity onto the studio floor, as considered as the replicas themselves.",
        },
        {
          id: "tools",
          label: "Studio tools",
          title: "Art tools & craftsmanship",
          description:
            "From the toolbox to the fine brushes and tweezers, the symbol marks the instruments of the craft — quiet, precise branding at the scale of the detail.",
        },
        {
          id: "stationery",
          label: "Stationery",
          title: "Brand stationery",
          description:
            "Business cards and letterhead in cream and red carry the identity into every introduction, with the same warmth as the studio's work.",
        },
        {
          id: "social",
          label: "Social media",
          title: "A message worth sharing.",
          description:
            "A social series built on one clear line — Don't dump your precious food anymore — presenting replicas as the lasting way to show food.",
        },
      ],
      gallery: [
      { type: "image", src: "/images/work/replica-gallery/01-noodle-replica.webp", width: 2000, height: 1250, alt: "A food replica bowl of noodles being detailed with a fine brush, Replica Gallery wordmark", chapter: "craft" },
      { type: "image", src: "/images/work/replica-gallery/02-plate.webp", width: 2000, height: 1250, alt: "Plate of noodles held up to show the Replica Gallery mark on its base", chapter: "craft" },
      {
        type: "image",
        src: "/images/work/replica-gallery/04-apron.webp",
        width: 1500,
        height: 2000,
        alt: "Red apron with the Replica Gallery symbol on the pocket, holding brushes",
        chapter: "team",
        beside: { src: "/images/work/replica-gallery/03-polo.webp", width: 1500, height: 2000, alt: "Red polo shirt with the Replica Gallery logo" },
      },
      { type: "image", src: "/images/work/replica-gallery/06-caps.webp", width: 2000, height: 1250, alt: "Two Replica Gallery caps, red and cream", chapter: "team" },
      { type: "image", src: "/images/work/replica-gallery/05-toolbox.webp", width: 2000, height: 1250, alt: "Red Replica Gallery toolbox carried by hand", chapter: "tools" },
      {
        type: "image",
        src: "/images/work/replica-gallery/11-brushes.webp",
        width: 1500,
        height: 2000,
        alt: "Three fine black paint brushes marked with the Replica Gallery symbol, on red",
        chapter: "tools",
        beside: { src: "/images/work/replica-gallery/10-tweezers.webp", width: 1500, height: 2000, alt: "Steel tweezers engraved with the Replica Gallery symbol" },
      },
      {
        type: "image",
        src: "/images/work/replica-gallery/08-letterhead.webp",
        width: 1500,
        height: 2000,
        alt: "Replica Gallery letterhead held in hand",
        chapter: "stationery",
        beside: { src: "/images/work/replica-gallery/07-business-cards.webp", width: 1500, height: 2000, alt: "Replica Gallery business cards on red fabric" },
      },
      { type: "image", src: "/images/work/replica-gallery/09-social-posts.webp", width: 2000, height: 1250, alt: "Three Replica Gallery social media posts", chapter: "social" },
      ],
    },
  },
  {
    id: "catbo",
    title: "Catbo",
    image: null,
    logo: null, // no Catbo artwork supplied yet: "Coming soon" card, no page
    slug: "catbo",
    published: false,
  },
];

/**
 * Retired from the portfolio (2026-12-10) — kept for reference, not shown or
 * routed. Their client logos stay in /clients (used by the client carousel).
 * None was ever published, so no live URL changes.
 */
export const RETIRED_WORK = [
  { id: "pressd", title: "Press'd Cafe", slug: "pressd-cafe" },
  { id: "harven", title: "Harven", slug: "harven" },
  { id: "cravo", title: "Cravo - Resto Cafe", slug: "cravo-resto-cafe" },
] as const;

/** "View all projects" destination: the projects page (src/app/work/page.tsx). */
export const ALL_PROJECTS_HREF: string | null = "/work";

/** After the last project, "Next project" goes back to the first. */
export const NEXT_PROJECT_WRAPS = true;
