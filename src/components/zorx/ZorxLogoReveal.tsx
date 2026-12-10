import Image from "next/image";
import type { Ref } from "react";
import { ASSETS } from "@/config/brand";

interface Props {
  frameRef: Ref<HTMLDivElement>;
  artRef: Ref<HTMLDivElement>;
  zRef: Ref<HTMLDivElement>;
  xRef: Ref<HTMLDivElement>;
  taglineRef: Ref<HTMLDivElement>;
}

// Supplied artwork is served untouched (re-encoding would shift the Ice Blue).
// Low fetch priority: the loader video must win the bandwidth race.
const art = { unoptimized: true, draggable: false, loading: "eager", fetchPriority: "low" } as const;

/**
 * Experience two — the ZORX elements, each the supplied artwork as a separate,
 * individually animated element. o.png stays hidden until the loader video
 * has landed on it, so only one bird is ever on screen.
 */
export function ZorxLogoReveal({ frameRef, artRef, zRef, xRef, taglineRef }: Props) {
  return (
    <>
      {/* Ice Blue field: the full-screen preloader background, then the O, then the reel frame */}
      <div ref={frameRef} className="zorx-abs zorx-field" />

      <div ref={artRef} className="zorx-abs zorx-art">
        <span className="zorx-art-back" />
        <Image {...art} alt="" src={ASSETS.o} width={739} height={739} className="zorx-art-img" />
      </div>

      <div ref={zRef} className="zorx-abs zorx-square">
        <Image {...art} alt="" src={ASSETS.z} width={739} height={739} className="h-full w-full" />
      </div>
      <div ref={xRef} className="zorx-abs zorx-square">
        <Image {...art} alt="" src={ASSETS.x} width={739} height={739} className="h-full w-full" />
      </div>

      {/*
        INTERACTIVE AGENCY — the official lockup's own tagline band (rows
        683–773 of zorx-logo-ice.png), unchanged: same lettering, same Ice Blue
        as the logo everywhere else on the site.
      */}
      <div ref={taglineRef} className="zorx-abs zorx-tagline">
        <Image
          {...art}
          src={ASSETS.logoTagline.src}
          width={ASSETS.logoTagline.width}
          height={ASSETS.logoTagline.height}
          alt="Interactive Agency"
          className="h-full w-full"
        />
      </div>
    </>
  );
}
