"use client";

/**
 * Reel Collage demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer } from "./snapcn-player";
import { ReelCollage as Composition } from "@/registry/dahomey/snapcn/reel-collage";

const props = {
    "topLine": "Les vidéos",
    "bottomLine": "que vous publiez",
    "swapTop": "Surtout le",
    "swapBottom": "jour du lancement",
    "slides": [
      "/demo-media/photos/ganvie-lac.webp",
      "/demo-media/photos/ouidah-fresque.webp",
      "/demo-media/photos/kente-motifs.webp",
      "/demo-media/photos/cotonou-plage.webp",
      "/demo-media/photos/abomey-bougainvillier.webp"
    ],
    "collage": [
      "/demo-media/photos/ganvie-pirogue.webp",
      "/demo-media/photos/kente-metier.webp",
      "/demo-media/photos/ouidah-tata.webp",
      "/demo-media/photos/cotonou-fleurs.webp",
      "/demo-media/photos/ganvie-maison.webp"
    ]
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={96} fps={30} settleFrame={95} themeProps={{"background":"background","glowColor":"background","textColor":"foreground","flushColor":"background"}} title="Bobine de photos qui se ferme en collage" />;
}
