"use client";

/**
 * Capture Reveal demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer } from "./snapcn-player";
import { CaptureReveal as Composition } from "@/registry/dahomey/snapcn/capture-reveal";

const props = {
    "headline": "fini les | images clés",
    "capturing": "Capture de la sélection…",
    "copied": "Copié dans le presse-papiers.",
    "src": "/demo-media/photos/kente-motifs.webp"
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={130} fps={30} settleFrame={114} modeProp="mode" title="Capture d'écran révélée" />;
}
