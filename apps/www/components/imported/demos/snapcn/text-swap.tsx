"use client";

/**
 * Text Swap demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer } from "./snapcn-player";
import { TextSwap as Composition } from "@/registry/dahomey/snapcn/text-swap";

const props = {
    "fromText": "Facturation à la main",
    "toText": "Automatisée avec Lagune"
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={90} fps={30} settleFrame={37} themeProps={{"color":"foreground"}} title="Titre qui remplace une ligne" />;
}
