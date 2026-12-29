import { NextResponse, type NextRequest } from "next/server";
import { findLiveProject } from "@/lib/work/projects";

/**
 * Real 404s for unknown project pages (/work/{slug}).
 *
 * With cacheComponents the project route streams its prerendered shell (and a
 * 200) before the slug is checked inside <Suspense>, so `notFound()` there can
 * only swap the UI: the response stayed 200 (a soft 404), and React recorded
 * the failed boundary — logged as error #419 when the visitor left the page.
 * Next's documented fix is to decide before rendering, here: an unknown or
 * not-live slug is rewritten to a path no route matches, so the root
 * not-found page renders with a 404 status. Live projects pass straight through.
 */
export function proxy(request: NextRequest) {
  const raw = request.nextUrl.pathname.split("/")[2] ?? "";
  let slug = raw;
  try {
    slug = decodeURIComponent(raw);
  } catch {} // malformed escape: not a project either
  if (findLiveProject(slug)) return NextResponse.next();
  // Status set explicitly: Vercel serves the rewritten /404 as a static file,
  // which would otherwise keep a 200.
  return NextResponse.rewrite(new URL("/404", request.url), { status: 404 });
}

export const config = {
  // Only /work/{one segment}. The published slugs are listed so their pages
  // never run Proxy at all (no added latency); a slug missing from this list
  // still works — Proxy checks it against src/config/work.ts.
  matcher: ["/work/((?!boat-seafood-restaurant$|yeet-resto-cafe$|replica-gallery$|catbo$)[^/]+)"],
};
