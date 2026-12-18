"use client";

/**
 * Text Select demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer } from "./snapcn-player";
import { TextSelect as Composition } from "@/registry/dahomey/snapcn/text-select";

const props = {
    "headline": "Une commande dans votre projet.",
    "glow": false
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={72} fps={30} settleFrame={71} modeProp="mode" title="Ligne tapée puis sélectionnée" />;
}
