"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { servicesFont } from "@/components/services/font";
import { GREETINGS, GRAVITY_TUNING as T, SOCIALS, type SocialId } from "@/config/socials";
import { createGravityWorld, type GravityObject, type GravityWorld } from "@/lib/footer/gravityWorld";
import { ICON_R, LABEL_SIZE, LETTERS, SCENE_W, START, START_CARD_BOTTOM, TARGET, VIEW_H } from "@/lib/footer/thanksScene";
import "./GravityFooter.css";

/** Social glyphs (standard marks), drawn in a 24 × 24 box in the icon's `fg` colour. */
const GLYPHS: Record<SocialId, ReactNode> = {
  whatsapp: (
    <>
      <path d="M12 3.2a8.8 8.8 0 0 0-7.6 13.2L3.2 20.8l4.5-1.2A8.8 8.8 0 1 0 12 3.2Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M9.2 7.7c-.2-.4-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3c-.3.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.8 2.2.9 2.6.7 3.1.6.5 0 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3l-1.7-.8c-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-.3-.1-1.1-.4-2-1.3-.8-.7-1.3-1.5-1.4-1.8-.1-.3 0-.4.1-.5l.4-.5.3-.5v-.5l-.8-1.8Z" fill="currentColor" />
    </>
  ),
  linkedin: (
    <path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002ZM7 8.48H3V21h4V8.48Zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68Z" fill="currentColor" />
  ),
  instagram: (
    <>
      <rect x="3.3" y="3.3" width="17.4" height="17.4" rx="5" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="4.1" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.3" cy="6.7" r="1.25" fill="currentColor" />
    </>
  ),
  x: <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" fill="currentColor" />,
  facebook: (
    <path d="M13.4 21.5v-8h2.7l.4-3.1h-3.1V8.4c0-.9.25-1.5 1.55-1.5h1.65V4.1c-.29-.04-1.27-.12-2.41-.12-2.38 0-4.01 1.45-4.01 4.12v2.3H7.5v3.1h2.68v8h3.22Z" fill="currentColor" />
  ),
};

/** Scene → CSS: the designed spot of an object, as % of the stage. */
const pct = (y: number) => `${(y / VIEW_H) * 100}%`;
const at = (id: string): CSSProperties => ({ left: `${(START[id].x / SCENE_W) * 100}%`, top: pct(START[id].y) });
/** A card's start: as at(), lifted where the card is drawn larger than the design (gravityWorld startOf). */
const atCard = (id: string): CSSProperties => ({ ...at(id), top: `min(${pct(START[id].y)}, calc(${pct(START_CARD_BOTTOM)} - var(--label-h) / 2))` });

/**
 * The THANKS footer: five social icons above the outlined THANKS, with four
 * "thank you" greetings. Once the stage has been in view for a second,
 * gravity takes over (Matter.js — lib/footer/gravityWorld.ts): everything falls
 * onto the letters, which are solid (traced to their exact shapes, the custom A
 * included), and settles near the designed landing; then it is all physical —
 * knock things with the cursor, grab, drag and throw them. Social icons stay
 * links (a drag never opens them). Everything is real HTML moved by CSS
 * transforms; there is no canvas. Reduced motion: the landed composition, still.
 * Without JS (or if the physics fails to load): the designed composition.
 */
/**
 * Development overlay (?gravity-debug, dev builds only): letter parts, the gap
 * plugs, ceiling and safety floor, the ground line, and every live body (red
 * while it is being recovered). Drawn after each physics frame.
 */
function drawDebug(svg: SVGSVGElement, world: GravityWorld | null) {
  if (!world || !svg.closest("[data-debug]")) return;
  const d = world.debugShapes();
  const set = (sel: string, html: string) => {
    const g = svg.querySelector(`[data-debug="${sel}"]`);
    if (g && g.innerHTML !== html) g.innerHTML = html;
  };
  set("plugs", d.plugs.map((pts) => `<polygon points="${pts}"/>`).join(""));
  set("walls", d.walls.map((y) => `<line x1="0" x2="${SCENE_W}" y1="${y}" y2="${y}"/>`).join(""));
  svg.querySelector('[data-debug="ground"]')?.setAttribute("points", d.ground);
  set("bodies", d.bodies.map((b) => `<polygon points="${b.pts}"${b.rescue ? ' data-rescue=""' : ""}/>`).join(""));
}

export default function GravityFooter() {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current!;
    const play = stage.querySelector<HTMLElement>(".zorx-gravity-play")!;
    const section = stage.closest<HTMLElement>(".zorx-gravity")!;
    const debugSvg = stage.querySelector<SVGSVGElement>(".zorx-gravity-debug-live");
    const els = Array.from(stage.querySelectorAll<HTMLElement>("[data-body]"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (new URLSearchParams(window.location.search).has("gravity-debug")) stage.dataset.debug = "";

    // Scene-unit sizes for the current width (objects keep a legible minimum on phones).
    const sizes = (s: number) => {
      const r = Math.max(ICON_R, T.minIconPx / 2 / s);
      // the phone minimum, capped on the narrowest screens so the starting row of
      // cards (300 scene units apart) keeps 8 px between them (= --label-h in the CSS)
      const minLabel = Math.min(T.minLabelPx, ((300 * s - 8) * LABEL_SIZE.h) / LABEL_SIZE.w);
      const h = Math.max(LABEL_SIZE.h, minLabel / s);
      const w = (h * LABEL_SIZE.w) / LABEL_SIZE.h;
      return Object.fromEntries(els.map((el) => [el.dataset.body!, el.dataset.kind === "disc" ? { r } : { w, h }]));
    };
    const scaleNow = () => stage.clientWidth / SCENE_W;
    /**
     * The black space above the THANKS stage that the objects may fly into: up
     * to just below the last content of the section before (the offices), as
     * --room on the stage (the object layer extends that far up) and as the
     * physics ceiling — a few px lower, so nothing touches the layer's edge.
     */
    const CEIL_INSET = 14; // px between the ceiling and the layer's top (room for a turning card)
    const measureRoom = () => {
      const prev = section.previousElementSibling;
      const above = (prev?.lastElementChild ?? prev) as HTMLElement | null;
      const top = stage.getBoundingClientRect().top;
      const room = Math.max(parseFloat(getComputedStyle(section).paddingTop) || 0, above ? top - above.getBoundingClientRect().bottom - 12 : 0);
      stage.style.setProperty("--room", `${Math.round(room)}px`);
      return Math.round(room);
    };
    let room = measureRoom();
    const ceilingNow = () => -(room - CEIL_INSET) / scaleNow();

    // Reduced motion: the landed composition, placed once (CSS keeps it in scale).
    if (reduce) {
      for (const el of els) {
        const tg = TARGET[el.dataset.body!];
        el.style.left = `${(tg.x / SCENE_W) * 100}%`;
        el.style.top = `${(tg.y / VIEW_H) * 100}%`;
        el.style.transform = `translate(-50%, -50%) rotate(${tg.angle}deg)`;
      }
      return;
    }

    let alive = true;
    let world: GravityWorld | null = null;
    let triggered = false;
    let onScreen = false;
    let loading = false;

    // Runs only while released, on screen and in a visible tab (state mirrored as data-running).
    const run = () => {
      if (!world || !world.released) return;
      stage.dataset.released = "";
      if (onScreen && document.visibilityState === "visible") {
        world.start();
        stage.dataset.running = "";
      } else {
        world.stop();
        delete stage.dataset.running;
      }
    };

    const load = () => {
      if (loading) return;
      loading = true;
      import("matter-js")
        .then((mod) => {
          if (!alive) return;
          const M = (mod as unknown as { default?: typeof mod }).default ?? mod;
          const s = scaleNow();
          const z = sizes(s);
          const objects: GravityObject[] = els.map((el) => ({ id: el.dataset.body!, kind: el.dataset.kind as "disc" | "capsule", el, ...z[el.dataset.body!] }));
          world = createGravityWorld(M, objects, debugSvg ? () => drawDebug(debugSvg, world) : undefined);
          world.setCeiling(ceilingNow());
          // Hand the objects over from CSS placement to transforms — same pixels.
          for (const el of els) {
            el.style.left = "0";
            el.style.top = "0";
          }
          world.setScale(s, z);
          stage.dataset.physics = "";
          if (triggered) {
            world.release();
            run();
          }
        })
        .catch(() => {
          /* static fallback: the designed composition stays as it is */
        });
    };
    // matter-js is fetched only as the footer approaches.
    const near = new IntersectionObserver(
      (es) => {
        if (!es.some((e) => e.isIntersecting)) return;
        near.disconnect();
        load();
      },
      { rootMargin: "900px 0px" },
    );
    near.observe(stage);

    // Release: once, after the THANKS stage (icons, cards and letters) has stayed
    // at least 85% on screen for 1s, so the fall is seen rather than missed on
    // the way down. Scrolling it out of view before then cancels the release.
    let releaseTimer = 0;
    const trigger = new IntersectionObserver(
      (es) => {
        const inView = es[es.length - 1].intersectionRatio >= 0.85;
        if (!inView) {
          window.clearTimeout(releaseTimer);
          releaseTimer = 0;
          return;
        }
        if (releaseTimer) return;
        releaseTimer = window.setTimeout(() => {
          trigger.disconnect();
          triggered = true;
          if (world) {
            world.release();
            run();
          }
        }, 1000);
      },
      { threshold: [0, 0.85] },
    );
    trigger.observe(stage);

    const visible = new IntersectionObserver((es) => {
      onScreen = es[es.length - 1].isIntersecting;
      run();
    });
    visible.observe(play); // the whole flight space, so an object up in the black space keeps moving
    const onVisibility = () => run();
    document.addEventListener("visibilitychange", onVisibility);

    let lastW = stage.clientWidth;
    const ro = new ResizeObserver(() => {
      const w = stage.clientWidth;
      room = measureRoom();
      world?.setCeiling(ceilingNow());
      if (!world || Math.abs(w - lastW) < 1) return;
      lastW = w;
      const s = scaleNow();
      world.setScale(s, sizes(s));
      world.setCeiling(ceilingNow());
    });
    ro.observe(stage);
    if (section.previousElementSibling) ro.observe(section.previousElementSibling);

    // ---------------------------------------------------------------- pointer
    const toScene = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect(), s = r.width / SCENE_W;
      return { x: (e.clientX - r.left) / s, y: (e.clientY - r.top) / s };
    };
    const last = new Map<number, { x: number; y: number; t: number }>();
    const presses = new Map<number, { x: number; y: number; t: number; el: HTMLElement; moved: boolean }>();
    let suppressClick: HTMLElement | null = null;

    const onMove = (e: PointerEvent) => {
      const p = toScene(e);
      const press = presses.get(e.pointerId);
      if (press) {
        if (!press.moved && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 6) press.moved = true;
        world?.drag(e.pointerId, p, e.timeStamp);
      } else if (e.pointerType === "mouse") {
        const prev = last.get(e.pointerId);
        if (prev) world?.sweep(prev, p, e.timeStamp - prev.t, e.timeStamp);
      }
      last.set(e.pointerId, { ...p, t: e.timeStamp });
    };
    const onLeave = (e: PointerEvent) => last.delete(e.pointerId);
    // The page scrolling under a still pointer moves the scene, not the pointer:
    // start the next sweep afresh instead of reading that distance as a flick.
    const onScroll = () => last.clear();
    window.addEventListener("scroll", onScroll, { passive: true });
    const onDown = (e: PointerEvent) => {
      const el = (e.target as Element).closest<HTMLElement>("[data-body]");
      if (!el || !world?.released || e.button > 0) return;
      if (!world.grab(e.pointerId, el.dataset.body!, toScene(e), e.timeStamp)) return;
      presses.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp, el, moved: false });
      // Capture on the link itself when the object is one: the click that follows
      // a press is aimed at the capturing element, so captured on the <li> it would
      // never reach the <a> and the link would not open. (A drag's click is still
      // cancelled below.)
      (el.querySelector<HTMLElement>("a[href]") ?? el).setPointerCapture(e.pointerId);
      el.dataset.grabbed = "";
    };
    const onUp = (e: PointerEvent) => {
      const press = presses.get(e.pointerId);
      if (!press) return;
      presses.delete(e.pointerId);
      world?.drop(e.pointerId);
      delete press.el.dataset.grabbed;
      // A drag (or a long hold) is never a click: the link must not open.
      if (press.moved || e.timeStamp - press.t > 450 || e.type === "pointercancel") suppressClick = press.el;
    };
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element).closest<HTMLElement>("[data-body]");
      if (el && el === suppressClick) {
        e.preventDefault();
        e.stopPropagation();
      }
      suppressClick = null;
    };
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);
    stage.addEventListener("pointerdown", onDown);
    stage.addEventListener("pointerup", onUp);
    stage.addEventListener("pointercancel", onUp);
    stage.addEventListener("click", onClick, true);

    return () => {
      alive = false;
      near.disconnect();
      trigger.disconnect();
      window.clearTimeout(releaseTimer);
      visible.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      stage.removeEventListener("pointerdown", onDown);
      stage.removeEventListener("pointerup", onUp);
      stage.removeEventListener("pointercancel", onUp);
      stage.removeEventListener("click", onClick, true);
      world?.destroy();
      world = null;
      delete stage.dataset.physics;
      delete stage.dataset.released;
      delete stage.dataset.running;
      for (const el of els) {
        el.style.removeProperty("left");
        el.style.removeProperty("top");
        el.style.removeProperty("transform");
      }
    };
  }, []);

  // Greeting cards turn over on a deliberate click / tap / Enter / Space. A bubbling
  // listener: after a drag, the physics' capture-phase handler has already stopped
  // the click, so a drag or throw never flips a card. Works with reduced motion too.
  useEffect(() => {
    const stage = stageRef.current!;
    const onFlip = (e: MouseEvent) => {
      const el = (e.target as Element).closest<HTMLElement>('[data-kind="capsule"]');
      if (!el) return;
      const on = el.getAttribute("aria-pressed") !== "true";
      el.setAttribute("aria-pressed", String(on));
      if (on) el.dataset.flipped = "";
      else delete el.dataset.flipped;
      // the face on show is the one read out
      el.querySelector(".zorx-gravity-front")?.setAttribute("aria-hidden", String(on));
      el.querySelector(".zorx-gravity-back")?.setAttribute("aria-hidden", String(!on));
    };
    stage.addEventListener("click", onFlip);
    return () => stage.removeEventListener("click", onFlip);
  }, []);

  const debug = process.env.NODE_ENV !== "production"; // collision overlay (dev builds): add ?gravity-debug
  return (
    <section className={`zorx-gravity ${servicesFont.variable}`} aria-labelledby="zorx-gravity-title">
      <h2 id="zorx-gravity-title" className="sr-only">
        Thanks — follow ZORX
      </h2>
      <div
        ref={stageRef}
        className="zorx-gravity-stage"
        style={{ "--scene-w": SCENE_W, "--scene-h": VIEW_H } as CSSProperties}
      >
        <span className="zorx-gravity-row" aria-hidden="true" />
        {/* Layer 1 — the letters, cropped at the page's last line (their own clip) */}
        <svg className="zorx-gravity-letters" viewBox={`0 0 ${SCENE_W} ${VIEW_H}`} aria-hidden="true" focusable="false">
          {LETTERS.map((l) => (
            <path key={l.id} d={l.d} />
          ))}
        </svg>

        {/* Layer 2 — the objects: a layer reaching up into the black space above the
            footer (--room), clipped only at the page edges and its own top; the
            inner frame keeps the stage's coordinates. Only the objects take pointers. */}
        <div className="zorx-gravity-play">
          <div className="zorx-gravity-frame">
            {debug && (
              <svg className="zorx-gravity-debug-live" viewBox={`0 0 ${SCENE_W} ${VIEW_H}`} aria-hidden="true" focusable="false">
                <g className="zorx-gravity-debug-letters">
                  {LETTERS.flatMap((l) =>
                    l.parts.map((p, i) => (
                      <polygon key={`${l.id}${i}`} points={p.reduce<string[]>((s, v, j) => (j % 2 ? s : [...s, `${v},${p[j + 1]}`]), []).join(" ")} />
                    )),
                  )}
                </g>
                <g data-debug="plugs" />
                <g data-debug="walls" />
                <polyline data-debug="ground" />
                <g data-debug="bodies" />
              </svg>
            )}
        <ul className="zorx-gravity-socials" aria-label="ZORX on social media">
          {SOCIALS.map((s) => {
            const style = { ...at(s.id), "--bg": s.bg, "--fg": s.fg } as CSSProperties;
            const glyph = (
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                {GLYPHS[s.id]}
              </svg>
            );
            return (
              <li key={s.id} className="zorx-gravity-icon" data-body={s.id} data-kind="disc" style={style}>
                {s.href ? (
                  <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} draggable={false}>
                    {glyph}
                  </a>
                ) : (
                  <span role="img" aria-label={s.label}>
                    {glyph}
                  </span>
                )}
              </li>
            );
          })}
        </ul>

        {/* Greeting cards. The outer button is the physics body (position, rotation,
            drag, throw); only the inner card turns over (rotateY) — two layers, so
            a flip never disturbs the physics and the body never changes. */}
        {GREETINGS.map((g) => (
          <button
            key={g.id}
            type="button"
            className="zorx-gravity-label"
            data-body={g.id}
            data-kind="capsule"
            aria-pressed="false"
            style={{ ...atCard(g.id), "--bg": g.bg } as CSSProperties}
          >
            {/* the accessible name starts with the visible face; the hidden face is aria-hidden */}
            <span className="zorx-gravity-card">
              <span className="zorx-gravity-face zorx-gravity-front">{g.front}</span>
              <span className="zorx-gravity-face zorx-gravity-back" lang={g.backLang} dir={g.backDir} aria-hidden="true">
                {g.back}
              </span>
            </span>
            <span className="sr-only"> — thank you in {g.language}</span>
          </button>
        ))}
          </div>
        </div>
      </div>
    </section>
  );
}
