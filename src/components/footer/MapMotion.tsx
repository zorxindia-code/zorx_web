"use client";

import { gsap } from "gsap";
import { useEffect, useRef, type ReactNode } from "react";
import { MAP_INTERACTION_TUNING as T } from "@/config/mapInteraction";
import { mapBird } from "@/lib/mapFlight";
import { REST_OFFICE, spotlight, type OfficeId } from "@/lib/officeSpotlight";

const PLACE: Record<OfficeId, string> = { uae: "Dubai, UAE", india: "Kerala, India" };

/**
 * The map's runtime and the office spotlight.
 *  - the map is the site cursor's "map" zone (data-cursor-zone): over it the
 *    cursor becomes the map bird (BirdCursor + lib/mapFlight.ts)
 *  - registers the map's own bird element with lib/mapFlight.ts, which draws
 *    the one bird here whenever the cursor is not on the map (office hovered /
 *    focused, a pin selected, touch)
 *  - pins are buttons (big invisible hit areas): click / tap / Enter / Space
 *    selects an office; another pin switches; an empty map click or Escape clears
 *  - office columns ⇄ map: hovering / focusing a column makes it the active
 *    office (after a short settle delay); the shared state (lib/officeSpotlight)
 *    is mirrored as data attributes: the inactive column fades, the active pin
 *    gets the radar pulse
 *  - address reveal: when the active office CHANGES (not per frame, per
 *    revolution or per scroll) its city / address lines rise into their masks;
 *    a brief gap with no office (pointer passing from a column to a pin) is not
 *    a change; a rapid switch kills the running reveal and settles every line
 *  - resting office (config DEFAULT_OFFICE): active whenever no office is
 *    hovered / near / selected — from the first render (server markup), with
 *    the map's bird already circling its pin; after an interaction it returns
 *    once nothing has been active for the settle delay (a brief gap keeps the
 *    office that was active: no flicker between a column and its pin)
 *  - touch: a tap on an office column selects it (like its pin)
 *  - pulses run only while the map is on screen
 */
export default function MapMotion({ className, children }: { className: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = box.current!;
    const section = root.closest<HTMLElement>(".zorx-offices") ?? root;
    const svg = root.querySelector<SVGSVGElement>(".zorx-map-overlay")!;
    const auto = root.querySelector<HTMLElement>(".zorx-map-bird")!;
    const status = root.querySelector<HTMLElement>("[data-map-status]");
    const pins = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-pin]"));
    const markers = Array.from(root.querySelectorAll<SVGGElement>("[data-map-marker]"));
    const columns = Array.from(section.querySelectorAll<HTMLElement>(".zorx-office[data-office]"));
    const debug = process.env.NODE_ENV !== "production" && new URLSearchParams(location.search).has("map-debug");
    if (debug) root.dataset.debug = "";
    section.style.setProperty("--office-dim", String(T.inactiveOfficeOpacity));
    section.style.setProperty("--office-fade", `${T.officeTransitionDuration}s`);
    root.style.setProperty("--radar-s", `${T.radarDuration}s`);
    root.style.setProperty("--radar-o", String(T.radarOpacity));

    const ctx = {
      container: root,
      svg,
      auto,
      trail: root.querySelector<SVGPolylineElement>(".zorx-map-trail"),
      debug: debug ? root.querySelector<SVGGElement>(".zorx-map-debug") : null,
    };
    mapBird.attach(ctx);

    // ---------------------------------------------------------------- address reveal
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let shown: OfficeId | null = REST_OFFICE; // the office whose lines were last revealed (the resting one is already in place)
    let toDefault = 0;
    let reveal: gsap.core.Tween | null = null;
    const allLines = () => section.querySelectorAll<HTMLElement>("[data-reveal-line]");
    const settle = () => {
      reveal?.kill();
      reveal = null;
      gsap.set(allLines(), { clearProps: "transform,opacity" });
    };
    const revealOffice = (id: OfficeId) => {
      settle(); // never leave a line half hidden
      if (still) return;
      const lines = section.querySelectorAll<HTMLElement>(`.zorx-office[data-office="${id}"] [data-reveal-line]`);
      if (!lines.length) return;
      reveal = gsap.fromTo(
        lines,
        { y: T.addressRevealOffset, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: T.addressRevealDuration,
          stagger: T.addressRevealStagger,
          ease: T.addressRevealEase,
          overwrite: true,
          onComplete: settle,
        },
      );
    };
    const track = (a: OfficeId | null) => {
      window.clearTimeout(toDefault);
      if (a) {
        if (a !== shown) {
          shown = a;
          revealOffice(a);
        }
      } else toDefault = window.setTimeout(() => (shown = null), T.defaultStateDelayMs);
    };

    // ---------------------------------------------------------------- spotlight → DOM
    let resting = 0;
    const apply = (a: OfficeId | null) => {
      if (a) {
        section.dataset.activeOffice = a;
        root.dataset.active = a;
      } else {
        delete section.dataset.activeOffice;
        delete root.dataset.active;
      }
      markers.forEach((m) => (m.dataset.mapMarker === a ? (m.dataset.active = "") : delete m.dataset.active));
      track(a);
    };
    const paint = (initial?: boolean) => {
      const a = spotlight.active, sel = spotlight.get("selection");
      window.clearTimeout(resting);
      if (a || !REST_OFFICE) apply(a);
      else if (initial) apply(REST_OFFICE);
      else resting = window.setTimeout(() => apply(REST_OFFICE), T.defaultStateDelayMs);
      pins.forEach((p) => p.setAttribute("aria-pressed", String(p.dataset.pin === sel)));
      if (status) status.textContent = sel ? `${PLACE[sel]} office selected` : "";
    };
    const unsub = spotlight.subscribe(() => paint());
    paint(true);

    // ---------------------------------------------------------------- pins: select
    const select = (id: OfficeId | null) => spotlight.set("selection", id);
    const onPin = (e: MouseEvent) => {
      const pin = (e.target as Element).closest<HTMLElement>("[data-pin]");
      if (pin) {
        select(pin.dataset.pin as OfficeId);
        return;
      }
      if (root.contains(e.target as Node)) select(null); // an empty map click
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && spotlight.get("selection")) select(null);
    };
    root.addEventListener("click", onPin);
    document.addEventListener("keydown", onKey);

    // ---------------------------------------------------------------- columns / pins hovered or focused → active
    let timer = 0;
    const hover = (id: OfficeId | null) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => spotlight.set("hover", id), T.hoverDelayMs);
    };
    const offs: (() => void)[] = [];
    const watch = (el: HTMLElement, id: OfficeId, pointer: boolean) => {
      const on = (e: Event) => {
        // focus counts when it is keyboard focus (a mouse click also focuses a pin)
        if (e.type === "focusin" && !(e.target as Element).matches(":focus-visible")) return;
        // hover is a mouse / pen thing; a finger's enter / leave would just flicker
        if (e.type === "pointerenter" && (e as PointerEvent).pointerType === "touch") return;
        hover(id);
      };
      const off = (e: Event) => {
        if (e.type === "pointerleave" && (e as PointerEvent).pointerType === "touch") return;
        hover(null);
      };
      // a tap (not a scroll — that ends in pointercancel) selects the office
      const tap = (e: PointerEvent) => e.pointerType === "touch" && select(id);
      if (pointer) {
        el.addEventListener("pointerenter", on);
        el.addEventListener("pointerleave", off);
        el.addEventListener("pointerup", tap);
      }
      el.addEventListener("focusin", on);
      el.addEventListener("focusout", off);
      offs.push(() => {
        el.removeEventListener("pointerenter", on);
        el.removeEventListener("pointerleave", off);
        el.removeEventListener("pointerup", tap);
        el.removeEventListener("focusin", on);
        el.removeEventListener("focusout", off);
      });
    };
    columns.forEach((c) => watch(c, c.dataset.office as OfficeId, true));
    pins.forEach((p) => watch(p, p.dataset.pin as OfficeId, false)); // keyboard focus on a pin

    // ---------------------------------------------------------------- on screen / tab visibility
    // pulses / radar run only on screen — and never with reduced motion
    const io = new IntersectionObserver((es) => {
      const v = es[es.length - 1].isIntersecting;
      mapBird.setOnScreen(v);
      if (v && !still) root.dataset.playing = "";
      else delete root.dataset.playing;
    });
    io.observe(root);
    const onVisible = () => !document.hidden && mapBird.resume();
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      unsub();
      window.clearTimeout(timer);
      window.clearTimeout(toDefault);
      window.clearTimeout(resting);
      settle();
      offs.forEach((f) => f());
      root.removeEventListener("click", onPin);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onVisible);
      io.disconnect();
      mapBird.detach(ctx);
      spotlight.set("hover", null);
      spotlight.set("selection", null);
    };
  }, []);

  return (
    <div ref={box} className={className} data-cursor-zone="map" data-active={REST_OFFICE ?? undefined}>
      {children}
    </div>
  );
}
