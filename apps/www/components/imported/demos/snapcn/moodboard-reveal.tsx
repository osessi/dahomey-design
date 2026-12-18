"use client";

/**
 * Moodboard Reveal demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer } from "./snapcn-player";
import { MoodboardReveal as Composition } from "@/registry/dahomey/snapcn/moodboard-reveal";

const props = {
    "leadIn": "qui vous laisse",
    "emphasis": "choisir",
    "tailIn": "vos images.",
    "images": [
      "/demo-media/photos/ganvie-lac.webp",
      "/demo-media/photos/ouidah-fresque.webp",
      "/demo-media/photos/kente-motifs.webp",
      "/demo-media/photos/cotonou-plage.webp",
      "/demo-media/photos/abomey-bougainvillier.webp",
      "/demo-media/photos/ganvie-pirogue.webp",
      "/demo-media/photos/kente-metier.webp",
      "/demo-media/photos/ouidah-tata.webp"
    ],
    "heroImage": "/demo-media/photos/ganvie-pirogue.webp"
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={150} fps={30} settleFrame={149} title="Planche d'inspiration traversée" />;
}
