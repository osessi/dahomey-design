"use client";

/**
 * Word Flip demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer } from "./snapcn-player";
import { WordFlip as Composition } from "@/registry/dahomey/snapcn/word-flip";

const props = {
    "prefix": "Vous cherchez un",
    "words": [
      "portfolio",
      "site",
      "catalogue",
      "blog"
    ],
    "suffix": "moderne"
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={180} fps={30} settleFrame={171} themeProps={{"color":"foreground"}} title="Mot qui pivote en 3D" />;
}
