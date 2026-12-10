"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";
import type { ProjectChapter } from "@/config/work";

/**
 * Desktop story panel: the caption of the gallery chapter in view, centred in
 * the information column between the project details and the bottom links. Every chapter is rendered here, stacked in one grid cell
 * — the panel is as tall as the longest, so changing never shifts the layout —
 * and only the active one is shown. The panel is decorative (aria-hidden): the
 * captions themselves are real text in the gallery, under their media.
 *
 * Active chapter: the gallery item crossing a reading line at 45 % of the
 * viewport (one IntersectionObserver, no scroll listener, no per-frame work);
 * between items (the gaps) the current chapter stays — no flicker. At the end of
 * the page, where the last items may never reach the line, the last chapter.
 * Starts from the real scroll position, so a restored position shows its own
 * chapter. Changes: the old caption lifts and fades out, the new one rises in
 * (GSAP, transform + opacity, ~0.6 s); a new change overwrites one in progress.
 */
export function ProjectStory({ chapters }: { chapters: readonly ProjectChapter[] }) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = panel.current;
    const article = el?.closest("article");
    if (!el || !article || !("IntersectionObserver" in window)) return;
    const layers = new Map(
      Array.from(el.querySelectorAll<HTMLElement>("[data-story]")).map((l) => [l.dataset.story!, l]),
    );
    const items = Array.from(article.querySelectorAll<HTMLElement>("[data-chapter-media]"));
    const end = article.querySelector<HTMLElement>("[data-story-end]");
    if (!items.length) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const last = items[items.length - 1].dataset.chapterMedia!;

    let active = chapters[0]?.id ?? "";
    const onLine = new Set<HTMLElement>();
    let atEnd = false;

    const show = (id: string) => {
      if (id === active || !layers.has(id)) return;
      const from = layers.get(active);
      const to = layers.get(id)!;
      active = id;
      gsap.killTweensOf([...layers.values()]);
      for (const l of layers.values()) if (l !== from && l !== to) gsap.set(l, { autoAlpha: 0, y: 0 });
      if (reduce) {
        if (from) gsap.set(from, { autoAlpha: 0, y: 0 });
        gsap.set(to, { autoAlpha: 1, y: 0 });
        return;
      }
      if (from) gsap.to(from, { autoAlpha: 0, y: -10, duration: 0.24, ease: "power2.in" });
      gsap.fromTo(to, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.42, ease: "power2.out", delay: from ? 0.18 : 0 });
    };
    const update = () => {
      if (atEnd) return show(last);
      const item = items.find((i) => onLine.has(i));
      if (item) show(item.dataset.chapterMedia!);
    };

    const line = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) onLine.add(e.target as HTMLElement);
          else onLine.delete(e.target as HTMLElement);
        }
        update();
      },
      { rootMargin: "-45% 0px -54.9% 0px" },
    );
    const tail = new IntersectionObserver(([e]) => {
      atEnd = e.isIntersecting;
      update();
    });
    items.forEach((i) => line.observe(i));
    if (end) tail.observe(end);

    return () => {
      line.disconnect();
      tail.disconnect();
      gsap.killTweensOf([...layers.values()]);
      // back to the server-rendered state (first chapter shown, by CSS)
      gsap.set([...layers.values()], { clearProps: "opacity,visibility,transform" });
    };
  }, [chapters]);

  return (
    <div ref={panel} className="zorx-project-story" aria-hidden="true">
      {chapters.map((c, i) => (
        <div key={c.id} className="zorx-project-story-layer" data-story={c.id} data-first={i === 0 ? "" : undefined}>
          {c.label && (
            <p className="zorx-project-story-label">
              {String(i + 1).padStart(2, "0")} — {c.label}
            </p>
          )}
          <p className="zorx-project-story-title">{c.title}</p>
          <p className="zorx-project-story-text">{c.description}</p>
        </div>
      ))}
    </div>
  );
}
