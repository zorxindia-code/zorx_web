/**
 * Homepage ⇄ project page hand-off (client only).
 *
 * Leaving the homepage from a Featured Work card records where the user was,
 * relative to the Featured Work section. When the homepage is shown again
 * (Back to home, the logo, or the browser's back button) ZorxExperience takes
 * the record once and returns there, instead of starting the intro from the
 * top.
 *
 * The record lives in memory for client-side navigations, and is mirrored in
 * sessionStorage for when the project page was reloaded (memory gone): Back to
 * home, the logo or the browser's back button then still return. A fresh load
 * of the homepage ignores it and plays the intro; every homepage visit clears it.
 */
let workOffset: number | null = null;

const WORK = ".zorx-work:not(.zorx-work-index)"; // the homepage's section, not /work
export const HOME_RETURN_KEY = "zorx:home-return";

function remember(offset: number | null) {
  workOffset = offset;
  try {
    if (offset === null) sessionStorage.removeItem(HOME_RETURN_KEY);
    else sessionStorage.setItem(HOME_RETURN_KEY, String(offset));
  } catch {
    /* storage unavailable: memory only */
  }
}

export function leaveHomeForProject() {
  const section = document.querySelector<HTMLElement>(WORK);
  remember(section ? -section.getBoundingClientRect().top : null); // scrollY − section top
}

/** BACK TO HOME without a record (e.g. the project page was opened directly):
 *  return to the top of Featured Work. */
export function returnToWorkByDefault() {
  if (workOffset !== null) return;
  let stored: string | null = null;
  try {
    stored = sessionStorage.getItem(HOME_RETURN_KEY); // kept across a reload of the project page
  } catch {}
  const v = Number(stored);
  remember(stored !== null && Number.isFinite(v) ? v : 0);
}

let firstTake = true;

/** Where to return on the homepage (once): the page Y, or null for the top. */
export function takeHomeReturn(): (() => number) | null {
  let offset = workOffset;
  if (offset === null && firstTake) {
    // The memory is gone (the project page was reloaded). Return only when this
    // is a history navigation to the homepage, or a client-side one from a page
    // this document opened on (a project page) — never on a fresh load of "/".
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const openedElsewhere = nav ? new URL(nav.name).pathname !== "/" : false;
    if (nav?.type === "back_forward" || openedElsewhere) {
      try {
        const v = Number(sessionStorage.getItem(HOME_RETURN_KEY));
        if (sessionStorage.getItem(HOME_RETURN_KEY) !== null && Number.isFinite(v)) offset = v;
      } catch {}
    }
  }
  firstTake = false;
  remember(null);
  if (offset === null) return null;
  return () => {
    const section = document.querySelector<HTMLElement>(WORK);
    return section ? Math.max(0, section.getBoundingClientRect().top + window.scrollY + offset) : 0;
  };
}

/** Inline, before first paint (root layout). On the homepage: the browser must
 *  not restore an old scroll position (the intro starts at the top), and a
 *  history return to the homepage after a reload hides the page at once, so the
 *  preloader never shows (same rule as takeHomeReturn; ZorxExperience removes
 *  the flag). */
export const HOME_RETURN_SCRIPT = `try{if(location.pathname==="/"&&"scrollRestoration" in history)history.scrollRestoration="manual";var n=performance.getEntriesByType("navigation")[0];if(location.pathname==="/"&&n&&n.type==="back_forward"&&sessionStorage.getItem("${HOME_RETURN_KEY}")!==null)document.documentElement.setAttribute("data-zorx-return","")}catch(e){}`;
