"use client";

/**
 * Logo Flicker demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer } from "./snapcn-player";
import { LogoFlicker as Composition } from "@/registry/dahomey/snapcn/logo-flicker";

const props = {
    "logoSrc": "/brand/ifa-96.png",
    "brandName": "Lagune",
    "images": [
      "/demo-media/photos/ganvie-lac.webp",
      "/demo-media/photos/ouidah-fresque.webp",
      "/demo-media/photos/kente-motifs.webp",
      "/demo-media/photos/cotonou-plage.webp",
      "/demo-media/photos/abomey-bougainvillier.webp",
      "/demo-media/photos/ganvie-pirogue.webp",
      "/demo-media/photos/kente-metier.webp",
      "/demo-media/photos/ouidah-tata.webp"
    ]
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={100} fps={30} settleFrame={84} themeProps={{"background":"background"}} title="Logo révélé par un défilé d'images" />;
}
