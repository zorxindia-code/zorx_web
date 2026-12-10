# Source assets (not deployed)

Originals kept out of `public/`, so they are never served or shipped with the site:

| Path | What | Used to produce |
| --- | --- | --- |
| `videos/bird-videos/*.mp4` | Green-screen bird footage (originals) | `public/videos/bird/*`, `public/videos/contact/*` via `scripts/process-bird-video.mjs` |
| `videos/bird-videos/femalebird.mp4` | Female Manakin, green screen (supplied 2026-11-19) | `public/videos/contact/female-bird*` via `scripts/process-bird-video.mjs` (command in `src/config/contact.ts`) |
| `images/female-bird.png` | The female Manakin's earlier still (replaced by the clip) | — |
| `videos/Loading.mp4` | Original intro bird | `public/videos/optimized/loading-bird-ice.mp4` |
| `videos/Zorx Website video.mp4` | Showreel master since 2026-12-10 (1080p, 24 s, 37.7 MB, gitignored) | `public/videos/optimized/showreel-v2-{720,1080}.mp4`, `showreel-v2-poster.jpg` (first frame) |
| `videos/showreel.mp4` | Previous 4K showreel master (80 MB, gitignored; no longer served) | — |
| `icons/zorx-clients.png` | Client logo sheet | `public/clients/*.webp` (cut from the sheet) |
| `clients/*.png` | Client logos supplied in their own colours (originals, untouched) | `public/clients/halima-trading.webp`, `stepvision.webp` via `scripts/make-client-logo.mjs` (commands in `src/config/clients.ts`) |
| `screens/*` | Design reference screenshots | — |
| `fonts/Outfit/static/*` | Static Outfit cuts (the site uses the variable font) | — |
| `fonts/Outfit/Outfit-VariableFont_wght.{ttf,woff2}`, `OFL.txt` | The supplied variable font (TTF, the source) and its lossless WOFF2 re-packaging | read at build time by `next/font/local` (`src/components/services/font.ts`), which serves a fingerprinted copy — so not in `public/` |

## mockups/ (2026-12-10)

Original client mockups, unchanged (moved out of `public/MOCKUPS/`, 99 MB):
`YEET RESTO CAFE/` (6 JPG) and `REPLICA/` (11 PNG, fully opaque). The site serves
WebP copies (2000 px long side, quality 82) from `public/images/work/{slug}/`,
listed in `src/config/work.ts`. `replica brand mockup-02.png` (brushes) →
`11-brushes.webp`, shown beside the tweezers.

Added later: `YEET RESTO CAFE/yeet juice.jpg` and `YEET MOCUP-13.jpg` (supplied in
`public/images/work/yeet-resto-cafe/`, moved here) → `08-juice-cups.webp`,
`07-envelopes.webp`. `public/clients/yeet-resto-cafe.webp` is the logo cut from
`01-logo.webp` (red ground made transparent, the logo's colours unchanged, 240 px high).
