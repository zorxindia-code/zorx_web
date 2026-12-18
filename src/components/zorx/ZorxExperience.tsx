"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ASSETS, TUNING } from "@/config/brand";
import { computeLayout, type StageLayout } from "@/lib/zorx/layout";
import { createBirdController, waitForEssentials } from "@/lib/zorx/media";
import { buildScrollExperience, setInitialState, type Rig } from "@/lib/zorx/timelines";
import { takeHomeReturn } from "@/lib/work/navigation";
import { Preloader } from "./Preloader";
import { ZorxLogoReveal } from "./ZorxLogoReveal";
import { ShowreelSection } from "./ShowreelSection";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * The ZORX experience: one pinned stage, one scrubbed timeline. No React state —
 * the component renders once; GSAP drives everything through refs.
 *
 *   01  Loading (automatic, ≤ 2 s)  pure white, original bird video flapping
 *   02  scroll                      bird grows (still flapping); white contracts to the O
 *   03  scroll                      bird settles and becomes the O (o.png)
 *   04  scroll                      Z from the left + X from the right, identical motion
 *   05  scroll                      INTERACTIVE AGENCY (the logo's own band)
 *   06  scroll                      logo → Z | showreel | X
 *
 * After loading nothing moves on its own; the user's scroll drives every frame.
 *
 * Coming back from a project page (Back to home, the logo, browser back) the
 * intro is not replayed: no minimum loading time, and once the scroll scene is
 * built the page returns to where the user left Featured Work — hidden until
 * then (html[data-zorx-return]), so the top of the page never flashes.
 */
export default function ZorxExperience() {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const art = useRef<HTMLDivElement>(null);
  const z = useRef<HTMLDivElement>(null);
  const x = useRef<HTMLDivElement>(null);
  const tagline = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLDivElement>(null);
  const loader = useRef<HTMLVideoElement>(null);
  const loaderRing = useRef<HTMLDivElement>(null);
  const reel = useRef<HTMLDivElement>(null);
  const reelVideo = useRef<HTMLVideoElement>(null);

  useGSAP(
    (_ctx, contextSafe) => {
      const stageEl = stage.current!;
      const loaderEl = loader.current!;
      const reelEl = reel.current!;
      const reelVid = reelVideo.current!;
      const html = document.documentElement;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // The homepage always starts at the top (the intro), never where a reload
      // left it. Through ScrollTrigger: it keeps its own copy of the setting and
      // writes it back on every refresh — a plain history.scrollRestoration
      // = "manual" was reset to "auto" by the first refresh, so a reload
      // reopened mid-page (the head script sets it before first paint too).
      ScrollTrigger.clearScrollMemory("manual");
      window.scrollTo(0, 0);
      const returnTo = takeHomeReturn();
      if (returnTo) html.dataset.zorxReturn = "";
      else delete html.dataset.zorxReturn;
      html.classList.add("zorx-locked");
      ScrollTrigger.config({ ignoreMobileResize: true });

      const measure = () => computeLayout(stageEl.clientWidth, stageEl.clientHeight);
      let L: StageLayout = measure();
      const base = { art: 1, square: 1, video: 1, field: 1 };

      // Showreel buffering indicator — attribute toggles only, no re-renders.
      // On while the video genuinely can't play yet (or stalls); off the moment
      // it can play — even before it is started — so it never shows needlessly.
      const setReelLoading = (on: boolean) => (reelEl.dataset.loading = on ? "true" : "false");
      const onReelPlaying = () => setReelLoading(false);
      const onReelWaiting = () => setReelLoading(true);
      reelVid.addEventListener("playing", onReelPlaying);
      reelVid.addEventListener("canplay", onReelPlaying);
      reelVid.addEventListener("waiting", onReelWaiting);

      const rig: Rig = {
        stage: stageEl,
        frame: frame.current!,
        art: art.current!,
        loader: loaderEl,
        loaderRing: loaderRing.current!,
        bird: createBirdController(loaderEl, ASSETS.loaderDuration, reduce),
        z: z.current!,
        x: x.current!,
        tagline: tagline.current!,
        hint: hint.current!,
        reel: reelEl,
        reelVideo: reelVid,
        L: () => L,
        base: () => base,
        // Lazy: the showreel gets its poster and permission to buffer only now.
        onReelApproach: () => {
          // Data saving (the user's Save-Data setting, or a 2G/3G connection): the
          // 720p reel on every screen — half the bytes of the 1080p one. The hints
          // are optional (Chromium only); without them nothing changes.
          const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
          if (net && (net.saveData || /(^|-)(2g|3g)$/.test(net.effectiveType ?? ""))) {
            const large = reelVid.querySelector<HTMLSourceElement>(`source[src="${ASSETS.showreel.large}"]`);
            if (large) {
              large.remove();
              reelVid.load(); // re-select: the small source now matches everywhere
            }
          }
          if (reelVid.dataset.poster) reelVid.poster = reelVid.dataset.poster;
          reelVid.preload = "auto";
          reelEl.dataset.active = "";
        },
        reduce,
      };

      /** Static sizes, set once per layout. Elements are laid out at their largest state and scaled down. */
      const applyLayout = () => {
        base.art = Math.max(L.logo.art.w, L.comp.art.w);
        base.square = Math.max(L.logo.z.w, L.comp.z.w);
        base.video = L.logo.video.w;
        base.field = L.pre.frame.w; // square: the covering square around the O
        gsap.set(rig.frame, { width: base.field, height: base.field });
        gsap.set(rig.art, { width: base.art, height: base.art });
        gsap.set([rig.z, rig.x], { width: base.square, height: base.square });
        // CSS showed the same small icon before hydration, so this is invisible.
        gsap.set([rig.loader, rig.loaderRing], { left: 0, top: 0, width: base.video, height: base.video });
        const t = L.logo.tagline;
        gsap.set(rig.tagline, { x: t.x, y: t.y, width: t.w, height: t.h });
        const f = L.comp.frame;
        gsap.set(rig.reel, { x: f.x, y: f.y, width: f.w, height: f.h });
      };

      applyLayout();
      setInitialState(rig);
      gsap.set([rig.art, rig.z, rig.x, rig.tagline, rig.hint, rig.reel], { autoAlpha: 0 });

      // ------------------------------------------------ 01 · loading (~2 s)
      let alive = true;
      let scrollTl: gsap.core.Timeline | null = null;
      let disposeScroll: (() => void) | null = null;
      let arriveTimer = 0;
      let restoreFrame = 0;
      const essentials = waitForEssentials(
        loaderEl,
        Array.from(stageEl.querySelectorAll<HTMLImageElement>(".zorx-art img, .zorx-square img")),
        returnTo ? 0 : TUNING.loadingMinMs,
        TUNING.loadingMaxMs,
      );

      // ------------------------------------------------ B–D · scroll
      // Loading ends by handing control to the user — nothing advances by itself.
      essentials.promise
        .then(
          contextSafe!(() => {
            if (!alive) return;
            html.classList.remove("zorx-locked");
            const built = buildScrollExperience(rig);
            scrollTl = built.tl;
            disposeScroll = built.dispose;
            stageEl.dataset.ready = ""; // fades the scroll indicator in (CSS)
            if (returnTo) {
              // data-ready (above) lets the sections below build their own
              // triggers — Vision pins ~1 screen — in observers that run after
              // this task. Restore on the next frame, once every pin spacer
              // exists, so Featured Work's position is final (page still hidden).
              restoreFrame = requestAnimationFrame(() => {
                if (!alive) return;
                ScrollTrigger.refresh();
                window.scrollTo({ top: returnTo(), behavior: "instant" });
                ScrollTrigger.update();
                delete html.dataset.zorxReturn;
                html.dataset.zorxArrive = ""; // short fade in (CSS)
                arriveTimer = window.setTimeout(() => delete html.dataset.zorxArrive, 600);
              });
            }
          }),
        )
        .catch(() => {});

      // ------------------------------------------------ resize
      let lastW = stageEl.clientWidth;
      let timer = 0;
      const coarse = window.matchMedia("(pointer: coarse)").matches;
      const onResize = contextSafe!(() => {
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          const w = stageEl.clientWidth;
          if (coarse && w === lastW && Math.abs(stageEl.clientHeight - L.H) < L.H * 0.18) return; // URL bar
          lastW = w;
          L = measure();
          applyLayout();
          // Re-place every element for the new layout first: the O's resting spot
          // (between the handoff and the showreel) is a set, not a tween, so a
          // refresh alone would leave it where the old layout had it (found on a
          // portrait → landscape rotation). The refresh then re-renders every tween
          // at the current scroll position over it — same task, no paint between.
          setInitialState(rig);
          if (scrollTl) ScrollTrigger.refresh();
        }, 120);
      });
      window.addEventListener("resize", onResize);

      return () => {
        alive = false;
        essentials.cancel();
        disposeScroll?.();
        window.clearTimeout(timer);
        window.removeEventListener("resize", onResize);
        reelVid.removeEventListener("playing", onReelPlaying);
        reelVid.removeEventListener("canplay", onReelPlaying);
        reelVid.removeEventListener("waiting", onReelWaiting);
        reelVid.pause();
        rig.bird.dispose();
        html.classList.remove("zorx-locked");
        window.clearTimeout(arriveTimer);
        cancelAnimationFrame(restoreFrame);
        delete html.dataset.zorxReturn;
        delete html.dataset.zorxArrive;
        ScrollTrigger.clearScrollMemory("auto"); // other pages: the browser's own restoration
      };
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      <h1 className="sr-only">ZORX — Interactive Agency</h1>

      {/* The one pinned section. ScrollTrigger adds the scroll distance (pin spacing). */}
      <section ref={stage} className="zorx-stage" aria-label="ZORX showreel">
        <ZorxLogoReveal frameRef={frame} artRef={art} zRef={z} xRef={x} taglineRef={tagline} />
        <Preloader videoRef={loader} ringRef={loaderRing} />
        <ShowreelSection reelRef={reel} videoRef={reelVideo} />
        <div ref={hint} className="zorx-hint" aria-hidden="true">
          <div className="zorx-hint-inner">
            <span className="zorx-mouse">
              <span className="zorx-mouse-wheel" />
            </span>
          </div>
        </div>
      </section>

      <noscript>
        <style>{`.zorx-stage{display:none}html.zorx-locked{overflow:auto}`}</style>
        <div className="grid min-h-svh place-items-center bg-black p-8">
          <Image
            src={ASSETS.logoWhite}
            alt="ZORX — Interactive Agency"
            width={1920}
            height={774}
            unoptimized
            className="h-auto w-full max-w-xl"
          />
        </div>
      </noscript>
    </div>
  );
}
