import Image from "next/image";
import Link from "next/link";
import { ASSETS } from "@/config/brand";
import { CONTACT_HREF } from "@/config/contact";
import { BackHomeLink } from "./BackHomeLink";
import "./ProjectPage.css";

/** Thin directional arrows of the project pages' text links. */
export function Arrow({ dir }: { dir: "left" | "right" | "out" }) {
  if (dir === "out")
    return (
      <svg className="zorx-project-arrow-out" viewBox="0 0 12 12" aria-hidden="true">
        <path d="M1.5 10.5 10.5 1.5M3.5 1.5h7v7" />
      </svg>
    );
  return (
    <svg className="zorx-project-arrow" viewBox="0 0 28 12" aria-hidden="true">
      <path d={dir === "left" ? "M27 6H1M6.5 .5 1 6l5.5 5.5" : "M1 6h26M21.5 .5 27 6l-5.5 5.5"} />
    </svg>
  );
}

/**
 * The project pages' header (also /work): Back to home · the ZORX lockup ·
 * Let's talk. Must sit inside a `.zorx-project` root (its geometry variables).
 */
export function ProjectHeader() {
  const external = !!CONTACT_HREF && /^https?:/.test(CONTACT_HREF);
  return (
    <header className="zorx-project-header">
      <BackHomeLink className="zorx-project-link zorx-project-back zorx-cta-host">
        <Arrow dir="left" />
        <span className="zorx-cta">Back to home</span>
      </BackHomeLink>
      <Link href="/" className="zorx-project-logo" aria-label="ZORX — home">
        <Image
          src={ASSETS.logoWhite}
          alt="ZORX Interactive Agency"
          width={1920}
          height={774}
          unoptimized // the supplied file as is: re-encoding would shift its Ice Blue
          priority
        />
      </Link>
      {CONTACT_HREF &&
        (external ? (
          <a href={CONTACT_HREF} target="_blank" rel="noopener noreferrer" className="zorx-project-link zorx-project-talk zorx-cta-host">
            <span className="zorx-cta">Let&apos;s talk</span>
            <span className="sr-only"> (opens WhatsApp in a new tab)</span>
          </a>
        ) : (
          <Link href={CONTACT_HREF} className="zorx-project-link zorx-project-talk zorx-cta-host">
            <span className="zorx-cta">Let&apos;s talk</span>
          </Link>
        ))}
    </header>
  );
}
