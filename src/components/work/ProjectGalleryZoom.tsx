"use client";

import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import type ViewerComponent from "./ImageViewer";
import type { ViewerItem } from "./ImageViewer";

// The viewer's code and styles load on demand: fetched when the pointer or focus
// first reaches the gallery, otherwise on the first click. A plain import()
// rather than next/dynamic: no Suspense boundary, so no reveal delay on first open.
type Viewer = ComponentType<Parameters<typeof ViewerComponent>[0]>;
let viewer: Promise<Viewer> | null = null;
const loadViewer = () => (viewer ??= import("./ImageViewer").then((m) => m.default));

/**
 * Makes a project gallery's images open in the fullscreen viewer. The images are
 * server-rendered buttons ([data-zoom] = index into `items`); this listens on the
 * gallery for their clicks (mouse, touch, Enter / Space) — no per-image handlers.
 */
export function ProjectGalleryZoom({ items }: { items: ViewerItem[] }) {
  const anchor = useRef<HTMLSpanElement>(null);
  const gallery = useRef<HTMLElement | null>(null);
  const [start, setStart] = useState<number | null>(null);
  const [ImageViewer, setImageViewer] = useState<Viewer | null>(null);

  useEffect(() => {
    const g = anchor.current?.closest<HTMLElement>(".zorx-project-gallery");
    if (!g) return;
    gallery.current = g;
    const onClick = (e: MouseEvent) => {
      const t = (e.target as Element).closest<HTMLElement>("[data-zoom]");
      if (!t) return;
      const i = Number(t.dataset.zoom);
      loadViewer().then(
        (V) => {
          setImageViewer(() => V);
          setStart(i);
        },
        () => (viewer = null), // offline: try again on the next click
      );
    };
    const warm = () => void loadViewer().then((V) => setImageViewer(() => V), () => (viewer = null));
    // Each image's loader (ZoomButton) goes once the image has loaded, or failed.
    const loaded = (img: HTMLImageElement) => img.closest("[data-zoom]")?.setAttribute("data-loaded", "");
    const onLoad = (e: Event) => loaded(e.target as HTMLImageElement);
    const imgs = Array.from(g.querySelectorAll<HTMLImageElement>("[data-zoom] > img"));
    for (const img of imgs) {
      if (img.complete) loaded(img);
      else {
        img.addEventListener("load", onLoad, { once: true });
        img.addEventListener("error", onLoad, { once: true });
      }
    }
    g.addEventListener("click", onClick);
    g.addEventListener("pointerover", warm, { once: true });
    g.addEventListener("focusin", warm, { once: true });
    return () => {
      for (const img of imgs) {
        img.removeEventListener("load", onLoad);
        img.removeEventListener("error", onLoad);
      }
      g.removeEventListener("click", onClick);
      g.removeEventListener("pointerover", warm);
      g.removeEventListener("focusin", warm);
    };
  }, []);

  const trigger = useCallback((i: number) => gallery.current?.querySelector<HTMLElement>(`[data-zoom="${i}"]`) ?? null, []);
  const onClose = useCallback(() => setStart(null), []);

  return (
    <>
      <span ref={anchor} hidden />
      {start !== null && ImageViewer && <ImageViewer items={items} start={start} trigger={trigger} onClose={onClose} />}
    </>
  );
}
