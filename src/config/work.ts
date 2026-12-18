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

export interface ProjectLink {
  /** e.g. "Visit website" (shown in capitals, with the ↗ arrow). */
  label: string;
  /** http(s) URL; null = not available yet (shown disabled, not clickable). */
  href: string | null;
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
  /** External links beside Next project, in order (each opens in a new tab).
   *  A link whose href is null shows disabled until a URL is added. */
  links: readonly ProjectLink[];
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
    // Supplied 2026-12-10 (public/images/work/boat-seafood/): the card image
    // (BOAT-thmbnail.jpg) and the gallery, boat-1 … boat-7 in the client's order.
    image: { src: "/images/work/boat-seafood/BOAT-thmbnail.jpg", width: 1600, height: 1000 },
    logo: { src: "/clients/boat.webp", width: 97, height: 105 },
    slug: "boat-seafood-restaurant",
    published: true,
    page: {
      displayTitle: "BOAT",
      // Year and services as on the approved page design (2026-11-19); website
      // supplied by ZORX (2026-11-19).
      year: "2026",
      services: ["Branding", "Website", "Graphic design", "Digital Marketing"],
      description: null,
      links: [
        { label: "Visit website", href: "https://boatseafood.com/" },
        { label: "Visit Instagram", href: "https://www.instagram.com/boat_seafood_/" },
      ],
      // Editorial captions written from the supplied mockups (draft copy, 2026-12-10).
      chapters: [
        {
          id: "identity",
          label: "Brand identity",
          title: "A seafood brand, set afloat.",
          description:
            "A sailboat whose hull is a fish, paired with a refined serif wordmark and set in deep navy — a mark that says sea and seafood at a glance.",
        },
        {
          id: "venue",
          label: "Signage",
          title: "A name on the waterfront.",
          description:
            "The round navy sign carries the mark over the restaurant's seafront terrace, introducing the brand where guests arrive.",
        },
        {
          id: "uniforms",
          label: "Uniforms",
          title: "Dressed for the service.",
          description:
            "Navy and sand uniforms for the front-of-house team — striped ties, wave-striped aprons and the sailboat mark on every collar.",
        },
        {
          id: "packaging",
          label: "Takeaway packaging",
          title: "The sea, carried home.",
          description:
            "A kraft carrier bag with bold wave stripes and a QR code, and a navy gable box with a matching kraft bowl — the identity in every order.",
        },
        {
          id: "campaign",
          label: "Launch campaign",
          title: "Counting down to opening.",
          description:
            "A countdown series for social media, with each number shaped from seafood — lobster, mussels and prawn — on the brand's sea-turquoise.",
        },
        {
          id: "pattern",
          label: "Brand pattern",
          title: "Waves, nets and the catch.",
          description:
            "A line-drawn pattern of boats, anchors, fish and shells in turquoise, brought to the tables as part of the dining room.",
        },
        {
          id: "details",
          label: "Brand details",
          title: "Down to the last detail.",
          description:
            "Even the tissue box carries the brand — a wave-cut opening, the mark and the restaurant's web address.",
        },
      ],
      gallery: [
      { type: "image", src: "/images/work/boat-seafood/boat-1.png", width: 1600, height: 1000, alt: "BOAT Seafood Restaurant logo — a sailboat with a fish-shaped hull — in white on navy", chapter: "identity" },
      { type: "image", src: "/images/work/boat-seafood/boat-2.jpg", width: 1600, height: 1000, alt: "Seafront restaurant terrace at sunset with the round navy BOAT sign", chapter: "venue" },
      { type: "image", src: "/images/work/boat-seafood/boat-3.png", width: 1600, height: 1000, alt: "BOAT restaurant team in navy and sand uniforms with striped ties and aprons", chapter: "uniforms" },
      {
        type: "image", src: "/images/work/boat-seafood/boat-4.1.webp", width: 1500, height: 2000,
        alt: "Kraft BOAT carrier bag with the navy logo, wave stripes and a QR code, carried along a seafront",
        beside: { src: "/images/work/boat-seafood/boat-4.2.webp", width: 1500, height: 2000, alt: "Navy BOAT takeaway box with white waves beside a kraft food bowl and wooden cutlery" },
        chapter: "packaging",
      },
      { type: "image", src: "/images/work/boat-seafood/boat-5.png", width: 1600, height: 1000, alt: "Three BOAT countdown posts — 1, 2 and 3 days to go — with numbers made of lobster, mussels and prawn", chapter: "campaign" },
      { type: "image", src: "/images/work/boat-seafood/boat-6.png", width: 1600, height: 1000, alt: "Turquoise table top with BOAT's line-drawn pattern of boats, anchors, fish and shells", chapter: "pattern" },
      { type: "image", src: "/images/work/boat-seafood/boat-7.webp", width: 2000, height: 1250, alt: "Navy BOAT tissue box with a wave-shaped opening and boatseafood.com, on the shoreline", chapter: "details" },
      ],
      placeholderColors: ["#133a4f", "#78b9bf"], // the design's blocks (only while a gallery is empty)
    },
  },
  {
    id: "yeet",
    title: "Yeet Resto Cafe",
    // Supplied mockups (2026-12-10), web copies of assets-src/mockups/YEET RESTO CAFE.
    image: { src: "/images/work/yeet-resto-cafe/yeet-thumbnail.jpg", width: 1600, height: 1001 }, // dedicated thumbnail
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
      links: [
        { label: "Visit website", href: "https://yeetresto.com/" },
        { label: "Visit Instagram", href: null }, // to be supplied
      ],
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
          label: "Website design",
          title: "Digital that feels delicious.",
          description:
            "A responsive website that brings the YEET brand online — bold food imagery and clear layouts, designed for desktop and mobile alike.",
        },
        {
          id: "packaging",
          label: "Packaging design",
          title: "Branding beyond the screen.",
          description:
            "The identity carried into physical packaging: on the takeaway bag the logo is joined by hand-drawn food icons, so every order leaves carrying the brand.",
        },
        {
          id: "stationery",
          label: "Business stationery",
          title: "Consistency in every detail.",
          description:
            "A die-cut business card shaped by the logo's E, a clean letterhead and red envelopes — the brand kept consistent in everyday business communication.",
        },
        {
          id: "cups",
          label: "Takeaway cups",
          title: "Made to be carried.",
          description:
            "Clear drink cups printed in the brand's red: the YEET wordmark on one side, a round “100% fresh and made with pure love” badge on the other.",
        },
        {
          id: "stickers",
          label: "Sticker pack",
          title: "Little pieces of personality.",
          description:
            "A pack of die-cut stickers drawn from the brand's playful icons — smiling characters, fries, a soft drink and the bold Yeet E — sealed in a clear bag topped with the logo.",
        },
      ],
      gallery: [
      { type: "image", src: "/images/work/yeet-resto-cafe/01-logo.webp", width: 2000, height: 1250, alt: "Yeet Resto Cafe logo in raised red and white lettering on red", chapter: "identity" },
      {
        type: "image",
        src: "/images/work/yeet-resto-cafe/02-website-laptop.webp",
        width: 1080,
        height: 1440,
        alt: "Yeet Resto Cafe website home page on a laptop resting on a red velvet chair",
        chapter: "website",
        beside: { src: "/images/work/yeet-resto-cafe/03-website-phone.webp", width: 1080, height: 1440, alt: "Yeet Resto Cafe website home page on a phone, against a red grid" },
      },
      { type: "image", src: "/images/work/yeet-resto-cafe/04-takeaway-bag.webp", width: 1585, height: 992, alt: "Yellow Yeet Resto Cafe takeaway bag with the logo and food icons, on a red grid", chapter: "packaging" },
      { type: "image", src: "/images/work/yeet-resto-cafe/05-business-cards.webp", width: 1600, height: 1000, alt: "Front and back of red die-cut Yeet Resto Cafe business cards on a yellow grid fabric", chapter: "stationery" },
      { type: "image", src: "/images/work/yeet-resto-cafe/06-letterhead.webp", width: 1600, height: 1000, alt: "Yeet Resto Cafe letterhead beside a burger and fries", chapter: "stationery" },
      { type: "image", src: "/images/work/yeet-resto-cafe/07-envelopes.webp", width: 1586, height: 992, alt: "Front and back of red grid-patterned Yeet Resto Cafe envelopes, on yellow", chapter: "stationery" },
      { type: "image", src: "/images/work/yeet-resto-cafe/08-juice-cups.webp", width: 2000, height: 1250, alt: "Two iced drinks in clear cups printed with the Yeet logo and a “made with pure love” badge", chapter: "cups" },
      { type: "image", src: "/images/work/yeet-resto-cafe/09-stickers.webp", width: 1600, height: 1001, alt: "Clear bag of Yeet stickers — smiling characters, fries, a drink and the Yeet E — on a red grid", chapter: "stickers" },
      ],
    },
  },
  {
    id: "replica",
    title: "Replica Gallery",
    // Supplied mockups (2026-12-10), web copies of assets-src/mockups/REPLICA.
    image: { src: "/images/work/replica-gallery/replica-thumbnail.webp", width: 1600, height: 1000 },
    logo: { src: "/clients/replica-gallery.webp", width: 258, height: 62 },
    slug: "replica-gallery",
    published: true,
    page: {
      year: "2026",
      // What the supplied mockups show ZORX made; confirm with the team.
      services: ["Branding", "Brand applications", "Stationery", "Social media"],
      description: null,
      links: [
        { label: "Visit website", href: "https://replicagallery.com/" },
        { label: "Visit Instagram", href: "https://www.instagram.com/replicagalleryuae/" },
      ],
      // Editorial captions for the supplied mockups (draft copy, 2026-12-10).
      chapters: [
        {
          id: "identity",
          label: "Brand Identity",
          title: "The Craft, Made Visible.",
          description:
            "A distinctive visual identity for Replica Gallery, combining a confident wordmark, a plate-inspired symbol and a rich red palette that reflects the artistry of food replication.",
        },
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
      { type: "image", src: "/images/work/replica-gallery/replica-thumbnail.webp", width: 1600, height: 1000, alt: "Replica Gallery logo in white on a deep red background", chapter: "identity" },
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
    // Supplied 2026-12-10 (public/images/work/catbo/). Catbo is BOAT Seafood
    // Restaurant's brand mascot (catbo-2, -7, -8 carry the BOAT logo).
    image: { src: "/images/work/catbo/catbo-web-thumbnail.jpg", width: 1600, height: 1000 },
    // the CATBO wordmark of catbo-1.jpg in white (its navy-on-cream turned to white on transparent)
    logo: { src: "/clients/catbo.webp", width: 441, height: 120 },
    slug: "catbo",
    published: true,
    page: {
      displayTitle: "CATBO",
      year: "2026",
      // What the supplied mockups show ZORX made; confirm with the team.
      services: ["Mascot design", "Character branding", "Merchandise", "Print design"],
      description: null,
      // URL as supplied by ZORX (2026-12-18).
      links: [{ label: "Visit CATBO", href: "https://www.instagram.com/boat_seafood_/" }],
      // Editorial captions for the supplied mockups (draft copy, 2026-12-10).
      // Not shown: catbo-3 ("360 View" — a slide holding a 360.mp4 placeholder)
      // and catbo-9 ("Animated Series" — an empty video frame): their videos
      // were not supplied.
      chapters: [
        {
          id: "identity",
          label: "Logotype",
          title: "A name with a twist.",
          description:
            "A heavy, playful CATBO wordmark in deep navy, its B carrying a small sail — a nod to the restaurant the mascot belongs to.",
        },
        {
          id: "mascot",
          label: "Brand mascot",
          title: "Meet Catbo.",
          description:
            "A fluffy blue-and-white cat in a sailor's scarf, created as the mascot of BOAT Seafood Restaurant — with an appetite for fish to match the menu.",
        },
        {
          id: "merch",
          label: "Merchandise & installations",
          title: "Out in the world.",
          description:
            "The character brought off the screen: a life-size Catbo standing beside a CATBO sign outdoors, and a die-cut keychain small enough to take home.",
        },
        {
          id: "tables",
          label: "In the restaurant",
          title: "A host at every table.",
          description:
            "Catbo standees on the tables — lounging behind a Reserved sign with a QR code for reservations, and holding up the QR menu: So, what are we having?",
        },
        {
          id: "cards",
          label: "Print",
          title: "The king of the deck.",
          description:
            "A playing-card-style offer card with Catbo as the king, printed with the BOAT logo and a 20% discount for the guest's next visit.",
        },
      ],
      gallery: [
      { type: "image", src: "/images/work/catbo/catbo-1.jpg", width: 1600, height: 1000, alt: "The CATBO wordmark in navy on cream, its B carrying a small sail", chapter: "identity" },
      { type: "image", src: "/images/work/catbo/catbo-2.jpg", width: 1600, height: 1000, alt: "Catbo, the blue cat mascot of BOAT Seafood Restaurant, licking its lips and dreaming of fish", chapter: "mascot" },
      {
        type: "image",
        src: "/images/work/catbo/catbo-4.jpg",
        width: 752,
        height: 1003,
        alt: "A life-size Catbo figure standing beside a CATBO sign on a sunny street",
        chapter: "merch",
        beside: { src: "/images/work/catbo/catbo-5.jpg", width: 752, height: 1003, alt: "A die-cut Catbo keychain held up against navy" },
      },
      { type: "image", src: "/images/work/catbo/catbo-6.jpg", width: 1600, height: 1000, alt: "A Catbo table standee lounging behind a Reserved sign with a reservations QR code", chapter: "tables" },
      { type: "image", src: "/images/work/catbo/catbo-7.jpg", width: 1600, height: 1000, alt: "A Catbo table standee holding the QR menu: So, what are we having?", chapter: "tables" },
      { type: "image", src: "/images/work/catbo/catbo-8.jpg", width: 1600, height: 1000, alt: "A BOAT offer card in playing-card style with Catbo as the king and 20% off", chapter: "cards" },
      ],
    },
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
