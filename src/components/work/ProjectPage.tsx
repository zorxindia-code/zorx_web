import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { servicesFont } from "@/components/services/font";
import { LoadingIndicator } from "@/components/ui/LoadingIndicator";
import { INDEXABLE } from "@/config/seo";
import { nextProject, projectPath, type ProjectWithPage } from "@/lib/work/projects";
import type { ProjectChapter, ProjectMedia } from "@/config/work";
import { Arrow, ProjectHeader } from "./ProjectHeader";
import { ProjectGalleryZoom } from "./ProjectGalleryZoom";
import { ProjectStory } from "./ProjectStory";
import { ProjectVideo } from "./ProjectVideo";
import "./ProjectPage.css";

/**
 * A project page (/work/{slug}) — the approved design (1600 × 900 reference):
 * black page, Ice Blue type; fixed header with Back to home · the black ZORX lockup ·
 * Let's talk; a left information column (title, [year], services, description,
 * Next project · Visit website) that stays put while the narrow gallery column
 * scrolls. Phones / tablets: one column. Geometry in ProjectPage.css.
 *
 * Only real content is shown. In non-indexable builds (local, previews) missing
 * fields show as marked, muted placeholders and an empty gallery as the
 * design's colour blocks; unpublished pages do not exist on the live site.
 */

/** Design placeholder text, shown muted and only outside the live site. */
const DESCRIPTION_SLOT =
  "Lorem ipsum dolor sit amet, consectetuer adipiscing elit, sed diam nonummy nibh euismod tincidunt ut laoreet dolore magna aliquam erat volutpat. Ut wisi enim ad minim veniam, quis nostrud exerci tation ullamcorper suscipit lobortis nisl ut aliquip ex ea commodo consequat. Duis autem vel eum iriure dolor in hendrerit in vulputate velit esse molestie consequat, vel illum";

/** The design's gallery blocks (668 × 418 at 1600). */
const BLOCKS = ["8 / 5", "8 / 5"];
const BLOCK_COLORS = ["rgb(232 245 255 / 0.1)", "rgb(232 245 255 / 0.06)"];

export default function ProjectPage({ project }: { project: ProjectWithPage }) {
  const { page } = project;
  const slots = !INDEXABLE && !project.published; // marked placeholders: never on the live site
  const display = page.displayTitle ?? project.title;
  const next = nextProject(project);
  const blocks = slots && page.gallery.length === 0;
  const colors = page.placeholderColors?.length ? page.placeholderColors : BLOCK_COLORS;
  const groups = chapterGroups(page.gallery, page.chapters);
  const told = groups.some((g) => g.chapter);
  // every gallery image, a pair's two separately, in gallery order: the viewer's sequence
  const zoomable = page.gallery.flatMap((m) =>
    m.type !== "image" ? [] : [m, ...(m.beside ? [m.beside] : [])].map(({ src, width, height, alt }) => ({ src, width, height, alt })),
  );
  const zoomIndex = new Map(zoomable.map((z, i) => [z.src, i]));

  return (
    <div className={`zorx-project ${servicesFont.variable}`}>
      <ProjectHeader />

      <main className="zorx-project-main">
        <article className="zorx-project-article" aria-labelledby="zorx-project-title">
          <div className="zorx-project-info">
            <h1 id="zorx-project-title" className="zorx-project-title">
              {display === project.title ? (
                <span className="zorx-project-title-line">{display}</span>
              ) : (
                <>
                  <span className="zorx-project-title-line" aria-hidden="true">
                    {display}
                  </span>
                  <span className="sr-only">{project.title}</span>
                </>
              )}
            </h1>

            <div className="zorx-project-facts">
              {page.year ? (
                <p className="zorx-project-year">{page.year}</p>
              ) : (
                slots && (
                  <p className="zorx-project-year" data-slot="">
                    Year
                  </p>
                )
              )}
              {page.services.length > 0 ? (
                <ul className="zorx-project-services" aria-label="Services">
                  {page.services.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              ) : (
                slots && (
                  <p className="zorx-project-services" data-slot="">
                    Services to be supplied
                  </p>
                )
              )}
              {told && page.chapters ? (
                <ProjectStory chapters={page.chapters} />
              ) : page.description ? (
                <p className="zorx-project-description">{page.description}</p>
              ) : (
                slots && (
                  <p className="zorx-project-description" data-slot="" title="Placeholder — description to be supplied">
                    {DESCRIPTION_SLOT}
                  </p>
                )
              )}
            </div>

            <nav className="zorx-project-nav" aria-label="Project navigation">
              {next ? (
                <Link href={projectPath(next)} prefetch className="zorx-project-link zorx-project-next zorx-cta-host">
                  <Arrow dir="right" />
                  <span className="zorx-cta">Next project</span>
                  <span className="sr-only">: {next.title}</span>
                </Link>
              ) : (
                <span />
              )}
              {page.links.length > 0 ? (
                <ul className="zorx-project-external" aria-label="External links">
                  {page.links.map(({ label, href }) => (
                    <li key={label}>
                      {isWebUrl(href) ? (
                        <a href={href} target="_blank" rel="noopener noreferrer" className="zorx-project-link zorx-project-visit zorx-cta-host">
                          <span className="zorx-cta">{label}</span>
                          <Arrow dir="out" />
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      ) : (
                        // not available yet: shown, announced as unavailable, never navigates
                        <span className="zorx-project-link zorx-project-visit" role="link" aria-disabled="true">
                          <span>{label}</span>
                          <Arrow dir="out" />
                          <span className="sr-only"> (not available yet)</span>
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                slots && (
                  <span className="zorx-project-link zorx-project-visit" data-slot="" title="Website link to be supplied">
                    <span>Visit website</span>
                    <Arrow dir="out" />
                  </span>
                )
              )}
            </nav>
          </div>

          {/* media scrolling up under the fixed header fades into black (top only) */}
          <div className="zorx-project-fade" aria-hidden="true" />
          <section className="zorx-project-gallery" aria-label={`${project.title} — project gallery`}>
            {groups.map(({ chapter, items }) => (
              // one chapter's media, then its caption (shown under them on phones;
              // on desktop the caption is read here, shown in the story panel)
              <div key={items[0].src} className="zorx-project-group">
                {items.map((m) => (
                  <figure
                    key={m.src}
                    className={m.beside ? "zorx-project-media zorx-project-pair" : "zorx-project-media"}
                    style={m.beside ? undefined : { aspectRatio: `${m.width} / ${m.height}` }}
                    data-chapter-media={chapter?.id}
                  >
                    {m.type === "image" && m.beside ? (
                      [m, m.beside].map((p) => (
                        <ZoomButton key={p.src} index={zoomIndex.get(p.src)!} alt={p.alt}>
                          <Image
                            src={p.src}
                            alt={p.alt}
                            width={p.width}
                            height={p.height}
                            style={{ aspectRatio: `${m.width} / ${m.height}` }}
                            sizes="(max-width: 359px) calc(100vw - 2.5rem), (max-width: 1023px) calc(50vw - 1.5rem), min(21vw, 405px)"
                          />
                        </ZoomButton>
                      ))
                    ) : m.type === "video" ? (
                      <ProjectVideo media={m} />
                    ) : (
                      <ZoomButton index={zoomIndex.get(m.src)!} alt={m.alt}>
                        <Image
                          src={m.src}
                          alt={m.alt}
                          width={m.width}
                          height={m.height}
                          sizes="(max-width: 1023px) calc(100vw - 2.5rem), min(42vw, 810px)"
                          priority={m === page.gallery[0]}
                        />
                      </ZoomButton>
                    )}
                  </figure>
                ))}
                {chapter && (
                  <div className="zorx-project-caption">
                    {chapter.label && <p className="zorx-project-caption-label">{chapter.label}</p>}
                    <h2 className="zorx-project-caption-title">{chapter.title}</h2>
                    <p className="zorx-project-caption-text">{chapter.description}</p>
                  </div>
                )}
              </div>
            ))}
            {told && <span className="zorx-project-story-end" data-story-end="" aria-hidden="true" />}
            {zoomable.length > 0 && <ProjectGalleryZoom items={zoomable} />}
            {blocks &&
              BLOCKS.map((ratio, i) => (
                <div
                  key={`block-${i}-${ratio}`}
                  className="zorx-project-media zorx-project-block"
                  data-slot=""
                  aria-hidden="true"
                  style={{ aspectRatio: ratio, "--block": colors[i % colors.length] } as CSSProperties}
                />
              ))}
          </section>
        </article>
      </main>
    </div>
  );
}

/** A gallery image as the button that opens it in the fullscreen viewer (ProjectGalleryZoom).
 *  The ZORX loader sits behind the image until it has loaded (data-loaded, set by
 *  ProjectGalleryZoom); the image paints over it as it arrives. */
function ZoomButton({ index, alt, children }: { index: number; alt: string; children: ReactNode }) {
  return (
    <button type="button" className="zorx-project-zoom" data-zoom={index} aria-haspopup="dialog" aria-label={`${alt} — view full screen`}>
      <span className="zorx-project-loader" aria-hidden="true">
        <LoadingIndicator size={32} />
      </span>
      {children}
    </button>
  );
}

/** An absolute http(s) URL (anything else shows the link disabled). */
function isWebUrl(href: string | null): href is string {
  if (!href) return false;
  try {
    return /^https?:$/.test(new URL(href).protocol);
  } catch {
    return false;
  }
}

/** Consecutive gallery items of the same chapter, with that chapter (if any). */
function chapterGroups(gallery: readonly ProjectMedia[], chapters: readonly ProjectChapter[] = []) {
  const groups: { chapter: ProjectChapter | null; items: ProjectMedia[] }[] = [];
  for (const m of gallery) {
    const prev = groups[groups.length - 1];
    if (prev && m.chapter && prev.items[0].chapter === m.chapter) prev.items.push(m);
    else groups.push({ chapter: chapters.find((c) => c.id === m.chapter) ?? null, items: [m] });
  }
  return groups;
}
