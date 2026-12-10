import type { Metadata } from "next";
import FeaturedWork from "@/components/work/FeaturedWork";
import { ProjectHeader } from "@/components/work/ProjectHeader";
import { servicesFont } from "@/components/services/font";
import { OPEN_GRAPH, SITE_ORIGIN } from "@/config/seo";
import { FEATURED_WORK } from "@/config/work";
import { projectHref } from "@/lib/work/projects";

/**
 * /work — all projects: the homepage's Featured Work section (same cards, grid
 * and motion; src/config/work.ts is the only source) under the project pages'
 * header. Cards link only to pages live in this build; Catbo stays "Coming soon".
 */
const TITLE = "Our Work | ZORX Interactive Agency";
const DESCRIPTION = "Explore selected branding, website, creative design and digital projects by ZORX.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  ...(SITE_ORIGIN
    ? {
        alternates: { canonical: "/work" },
        openGraph: { ...OPEN_GRAPH, url: "/work", title: TITLE, description: DESCRIPTION },
        twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
      }
    : {}),
};

export default function WorkIndex() {
  const hrefs = Object.fromEntries(FEATURED_WORK.map((p) => [p.id, projectHref(p)]));
  return (
    <div className={`zorx-project zorx-work-page ${servicesFont.variable}`}>
      <ProjectHeader />
      <main>
        <FeaturedWork hrefs={hrefs} index />
      </main>
    </div>
  );
}
