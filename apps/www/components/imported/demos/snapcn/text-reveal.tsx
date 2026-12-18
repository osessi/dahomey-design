"use client";

/**
 * Text Reveal demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer } from "./snapcn-player";
import { TextReveal as Composition } from "@/registry/dahomey/snapcn/text-reveal";

const props = {
    "text": "Découvrez la facturation Lagune"
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={90} fps={30} settleFrame={42} themeProps={{"color":"foreground"}} title="Texte révélé mot à mot" />;
}
