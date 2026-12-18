"use client";

import { useLayoutEffect, useRef, useState } from "react";
import "./ImageViewer.css";

export type ViewerItem = { src: string; width: number; height: number; alt: string };

type Props = {
  items: readonly ViewerItem[];
  start: number;
  /** The gallery button that opens item i (null if it is not in the page). */
  trigger: (i: number) => HTMLElement | null;
  onClose: () => void;
};

type Api = { go: (dir: number) => void; zoomBy: (f: number) => void; reset: () => void; close: () => void; show: (i: number) => void };

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const STEP = 1.6; // zoom factor of the + / − buttons and keys
const pad2 = (n: number) => String(n).padStart(2, "0");

/**
 * Fullscreen viewer for project gallery images (loaded on demand by
 * ProjectGalleryZoom). A modal <dialog> — the page behind is inert, focus stays
 * inside, Escape closes — over pure black, the image fitted whole to the screen.
 *
 *  - opens from the clicked image (FLIP) and closes back into it while that
 *    image is still on screen; reduced motion: a short fade
 *  - shows the gallery's already loaded image at once, then swaps in the full
 *    size source once it has decoded (no preloading of other images)
 *  - zoom 1×–4× (less for smaller sources): wheel / trackpad and pinch zoom
 *    towards the pointer, double-click / double-tap toggles, drag pans; touch
 *    swipes change image at 1×. All gesture state is local — no React
 *    renders while zooming or panning; one transform per animation frame
 *  - while open, html.zorx-viewer-open: Lenis is paused (SmoothScrollProvider)
 *    and the bird cursor gives way to native cursors (BirdCursor.css); the page
 *    never scrolls, so closing returns exactly where it was
 */
export default function ImageViewer({ items, start, trigger, onClose }: Props) {
  const [index, setIndex] = useState(start);
  const dialog = useRef<HTMLDialogElement>(null);
  const bg = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const chrome = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const zoomOutBtn = useRef<HTMLButtonElement>(null);
  const zoomInBtn = useRef<HTMLButtonElement>(null);
  const api = useRef<Api | null>(null);

  useLayoutEffect(() => {
    const d = dialog.current!;
    const f = frame.current!;
    const im = img.current!;
    const html = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touchDevice = "ontouchstart" in window;

    let cur = -1;
    let s = 1; // zoom
    let x = 0; // pan, px from centre
    let y = 0;
    let max = 4;
    let fw = 0; // fitted size
    let fh = 0;
    let raf = 0;
    let closing = false;
    let done = false;
    let tapTimer = 0;
    let lastTap = { t: 0, x: 0, y: 0 };
    let hidden: HTMLElement | null = null;

    const vw = () => d.clientWidth;
    const vh = () => d.clientHeight;

    const fit = () => {
      const it = items[cur];
      const padY = Math.min(vw(), vh()) < 500 ? 56 : 68; // room for the controls
      const padX = vw() < 640 ? 0 : 24;
      const k = Math.min((vw() - padX * 2) / it.width, (vh() - padY * 2) / it.height);
      fw = it.width * k;
      fh = it.height * k;
      f.style.width = `${fw}px`;
      f.style.height = `${fh}px`;
      f.style.left = `${(vw() - fw) / 2}px`;
      f.style.top = `${(vh() - fh) / 2}px`;
      max = Math.min(4, Math.max(2, (it.width / fw) * 2.5));
    };
    const clamp = () => {
      s = Math.min(max, Math.max(1, s));
      const mx = Math.max(0, (fw * s - vw()) / 2);
      const my = Math.max(0, (fh * s - vh()) / 2);
      x = Math.min(mx, Math.max(-mx, x));
      y = Math.min(my, Math.max(-my, y));
    };
    const apply = (animate = false) => {
      cancelAnimationFrame(raf);
      raf = 0;
      im.style.transition = animate && !reduce ? `transform 0.42s ${EASE}` : "none";
      im.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`;
      d.toggleAttribute("data-zoomed", s > 1.01);
      zoomOutBtn.current?.setAttribute("aria-disabled", String(s <= 1.01));
      zoomInBtn.current?.setAttribute("aria-disabled", String(s >= max - 0.01));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(() => apply());
    };
    const zoomTo = (ns: number, cx: number, cy: number, animate: boolean) => {
      ns = Math.min(max, Math.max(1, ns));
      const px = cx - vw() / 2;
      const py = cy - vh() / 2;
      x = px - ((px - x) * ns) / s;
      y = py - ((py - y) * ns) / s;
      s = ns;
      clamp();
      if (animate) apply(true);
      else schedule();
    };
    const reset = () => {
      s = 1;
      x = 0;
      y = 0;
      apply(true);
    };

    const show = (i: number) => {
      if (i === cur) return;
      cur = i;
      s = 1;
      x = 0;
      y = 0;
      fit();
      apply();
      const it = items[i];
      const low = trigger(i)?.querySelector<HTMLImageElement>(":scope > img"); // the gallery image, not its loader
      const lowSrc = low?.complete && low.naturalWidth ? low.currentSrc : "";
      im.src = lowSrc || it.src;
      if (lowSrc && lowSrc !== new URL(it.src, location.href).href) {
        const hi = new Image();
        hi.src = it.src;
        hi.decode().then(
          () => {
            if (cur === i) im.src = it.src;
          },
          () => {},
        );
      }
    };
    const go = (dir: number) => {
      if (items.length < 2 || closing) return;
      setIndex((cur + dir + items.length) % items.length);
    };

    /** Animate the frame between the gallery image t and its fitted place. */
    const flip = (t: HTMLElement, opening: boolean) => {
      const r = t.getBoundingClientRect();
      const k = Math.max(r.width / fw, r.height / fh);
      const dx = r.left + r.width / 2 - vw() / 2;
      const dy = r.top + r.height / 2 - vh() / 2;
      const at = `translate(${dx}px, ${dy}px) scale(${k})`;
      hidden = t;
      t.style.visibility = "hidden";
      return f.animate(opening ? [{ transform: at }, { transform: "none" }] : [{ transform: "none" }, { transform: at }], {
        duration: opening ? 560 : 420,
        easing: EASE,
        fill: opening ? "none" : "forwards",
      });
    };
    const unhide = () => {
      if (hidden) hidden.style.visibility = "";
      hidden = null;
    };
    const onScreen = (t: HTMLElement | null) => {
      const r = t?.getBoundingClientRect();
      return !!r && r.width > 0 && r.bottom > 0 && r.top < window.innerHeight;
    };

    const finish = () => {
      if (done) return;
      done = true;
      unhide();
      html.classList.remove("zorx-viewer-open");
      if (d.open) d.close();
      trigger(start)?.focus({ preventScroll: true });
      onClose();
    };
    const close = () => {
      if (closing) return;
      closing = true;
      window.clearTimeout(tapTimer);
      const dur = reduce ? 150 : 380;
      const out = { duration: dur, easing: "ease-in", fill: "forwards" as const };
      bg.current?.animate([{ opacity: 1 }, { opacity: 0 }], out);
      chrome.current?.animate([{ opacity: 1 }, { opacity: 0 }], { ...out, duration: dur * 0.6 });
      const t = trigger(cur);
      const a =
        !reduce && s <= 1.01 && onScreen(t)
          ? flip(t!, false)
          : f.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: reduce ? "none" : "scale(0.96)" }], out);
      a.finished.then(finish, finish);
    };

    // ---------------------------------------------------------------- open
    html.classList.add("zorx-viewer-open");
    d.showModal();
    closeBtn.current?.focus({ preventScroll: true });
    show(start);
    const opener = trigger(start);
    if (reduce || !onScreen(opener)) f.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: "ease-out" });
    else flip(opener!, true).finished.then(unhide, unhide);

    // ---------------------------------------------------------- gestures
    const pts = new Map<number, { x: number; y: number }>();
    let drag: { x: number; y: number; ox: number; oy: number; moved: boolean; mouse: boolean; onImage: boolean } | null = null;
    let pinch: { d: number; mx: number; my: number; s: number; x: number; y: number } | null = null;

    const pair = () => {
      const [a, b] = [...pts.values()];
      return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
    };
    const startDrag = (p: { x: number; y: number }, mouse: boolean, onImage: boolean, moved = false) => {
      drag = { x: p.x, y: p.y, ox: x, oy: y, moved, mouse, onImage };
    };

    const onDown = (e: PointerEvent) => {
      if (closing || (e.target as Element).closest("button")) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      d.setPointerCapture(e.pointerId);
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) {
        pinch = { ...pair(), s, x, y };
        drag = null;
      } else if (pts.size === 1) {
        startDrag({ x: e.clientX, y: e.clientY }, e.pointerType === "mouse", !!(e.target as Element).closest(".zorx-viewer-frame"));
      }
    };
    const onMove = (e: PointerEvent) => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && pts.size >= 2) {
        const p = pair();
        const ns = Math.min(max * 1.15, Math.max(0.8, (pinch.s * p.d) / pinch.d));
        const px = pinch.mx - vw() / 2;
        const py = pinch.my - vh() / 2;
        x = px - ((px - pinch.x) * ns) / pinch.s + (p.mx - pinch.mx);
        y = py - ((py - pinch.y) * ns) / pinch.s + (p.my - pinch.my);
        s = ns;
        schedule();
        return;
      }
      if (!drag) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (!drag.moved) {
        if (Math.hypot(dx, dy) < 6) return;
        drag.moved = true;
        d.setAttribute("data-dragging", "");
      }
      if (s > 1.01) {
        x = drag.ox + dx;
        y = drag.oy + dy;
        clamp();
        schedule();
      } else if (!drag.mouse) {
        x = dx * 0.6; // swipe feedback at 1×
        schedule();
      }
    };
    const onUp = (e: PointerEvent) => {
      if (!pts.delete(e.pointerId)) return;
      if (pinch) {
        if (pts.size < 2) {
          pinch = null;
          clamp();
          apply(true);
          const rest = [...pts.values()][0];
          drag = null;
          if (rest) startDrag(rest, false, true, true); // pan on with the finger left; no tap
        }
        return;
      }
      const dr = drag;
      drag = null;
      d.removeAttribute("data-dragging");
      if (!dr || e.type === "pointercancel") return;
      if (dr.moved) {
        if (s <= 1.01 && !dr.mouse) {
          const dx = e.clientX - dr.x;
          x = 0;
          if (Math.abs(dx) > 60 && items.length > 1) go(dx < 0 ? 1 : -1);
          else apply(true);
        }
        return;
      }
      // a tap / click: double → toggle zoom; single on the black → close
      const now = performance.now();
      if (now - lastTap.t < 320 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30) {
        window.clearTimeout(tapTimer);
        lastTap = { t: 0, x: 0, y: 0 };
        if (s > 1.01) reset();
        else zoomTo(Math.min(2.5, max), e.clientX, e.clientY, true);
        return;
      }
      lastTap = { t: now, x: e.clientX, y: e.clientY };
      if (s <= 1.01 && !dr.onImage) tapTimer = window.setTimeout(close, 320);
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (closing) return;
      const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      zoomTo(s * Math.exp(-dy * (e.ctrlKey ? 0.01 : 0.002)), e.clientX, e.clientY, false);
    };
    const noTouchScroll = (e: TouchEvent) => e.preventDefault();
    // Safari (macOS) reports trackpad pinches as gesture events, not ctrl + wheel.
    let g0 = 1;
    const onGestureStart = (e: Event) => {
      e.preventDefault();
      g0 = s;
    };
    const onGestureChange = (e: Event) => {
      e.preventDefault();
      const g = e as Event & { scale: number; clientX: number; clientY: number };
      zoomTo(g0 * g.scale, g.clientX, g.clientY, false);
    };

    const onKey = (e: KeyboardEvent) => {
      if (closing) return;
      const k = e.key;
      const onButton = !!(e.target as Element).closest("button");
      if (k === "ArrowRight" || k === "ArrowLeft") {
        e.preventDefault();
        go(k === "ArrowRight" ? 1 : -1);
      } else if (k === "+" || k === "=") {
        e.preventDefault();
        zoomTo(s * STEP, vw() / 2, vh() / 2, true);
      } else if (k === "-" || k === "_") {
        e.preventDefault();
        zoomTo(s / STEP, vw() / 2, vh() / 2, true);
      } else if (k === "0") {
        e.preventDefault();
        reset();
      } else if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(k) || (k === " " && !onButton)) {
        e.preventDefault(); // never scroll the page behind
      }
    };
    const onCancel = (e: Event) => {
      e.preventDefault(); // Escape: close with the animation
      close();
    };
    const onResize = () => {
      fit();
      clamp();
      apply();
    };

    d.addEventListener("pointerdown", onDown);
    d.addEventListener("pointermove", onMove);
    d.addEventListener("pointerup", onUp);
    d.addEventListener("pointercancel", onUp);
    d.addEventListener("wheel", onWheel, { passive: false });
    d.addEventListener("touchmove", noTouchScroll, { passive: false });
    if (!touchDevice) {
      d.addEventListener("gesturestart", onGestureStart);
      d.addEventListener("gesturechange", onGestureChange);
    }
    d.addEventListener("keydown", onKey);
    d.addEventListener("cancel", onCancel);
    d.addEventListener("close", finish); // closed by the browser itself
    window.addEventListener("resize", onResize);

    api.current = {
      go,
      show,
      close,
      reset,
      zoomBy: (k: number) => zoomTo(s * k, vw() / 2, vh() / 2, true),
    };

    return () => {
      api.current = null;
      cancelAnimationFrame(raf);
      window.clearTimeout(tapTimer);
      d.removeEventListener("pointerdown", onDown);
      d.removeEventListener("pointermove", onMove);
      d.removeEventListener("pointerup", onUp);
      d.removeEventListener("pointercancel", onUp);
      d.removeEventListener("wheel", onWheel);
      d.removeEventListener("touchmove", noTouchScroll);
      d.removeEventListener("gesturestart", onGestureStart);
      d.removeEventListener("gesturechange", onGestureChange);
      d.removeEventListener("keydown", onKey);
      d.removeEventListener("cancel", onCancel);
      d.removeEventListener("close", finish);
      window.removeEventListener("resize", onResize);
      unhide();
      html.classList.remove("zorx-viewer-open");
      if (d.open) d.close();
    };
  }, [items, start, trigger, onClose]);

  useLayoutEffect(() => {
    api.current?.show(index);
  }, [index]);

  const many = items.length > 1;

  return (
    <dialog ref={dialog} className="zorx-viewer" aria-label="Image viewer" data-lenis-prevent="">
      <div ref={bg} className="zorx-viewer-bg" aria-hidden="true" />
      <div ref={frame} className="zorx-viewer-frame">
        {/* eslint-disable-next-line @next/next/no-img-element -- src set imperatively: the gallery's cached image, then the full-size source */}
        <img ref={img} className="zorx-viewer-img" alt={items[index].alt} draggable={false} decoding="async" />
      </div>
      <div ref={chrome} className="zorx-viewer-chrome">
        <div className="zorx-viewer-tools">
          <button ref={zoomOutBtn} type="button" className="zorx-viewer-btn" aria-label="Zoom out" onClick={() => api.current?.zoomBy(1 / STEP)}>
            <Icon d="M5 12h14" />
          </button>
          <button type="button" className="zorx-viewer-btn" aria-label="Reset zoom" onClick={() => api.current?.reset()}>
            <Icon d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
          </button>
          <button ref={zoomInBtn} type="button" className="zorx-viewer-btn" aria-label="Zoom in" onClick={() => api.current?.zoomBy(STEP)}>
            <Icon d="M5 12h14M12 5v14" />
          </button>
          <button ref={closeBtn} type="button" className="zorx-viewer-btn" aria-label="Close" onClick={() => api.current?.close()}>
            <Icon d="M6 6l12 12M18 6L6 18" />
          </button>
        </div>
        {many && (
          <div className="zorx-viewer-nav">
            <button type="button" className="zorx-viewer-btn" aria-label="Previous image" onClick={() => api.current?.go(-1)}>
              <Icon d="M15 5l-7 7 7 7" />
            </button>
            <p className="zorx-viewer-count" aria-live="polite">
              <span className="sr-only">Image </span>
              {pad2(index + 1)} / {pad2(items.length)}
            </p>
            <button type="button" className="zorx-viewer-btn" aria-label="Next image" onClick={() => api.current?.go(1)}>
              <Icon d="M9 5l7 7-7 7" />
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}

function Icon({ d }: { d: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
