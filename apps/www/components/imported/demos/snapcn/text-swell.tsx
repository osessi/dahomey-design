"use client";

/**
 * Text Swell demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer } from "./snapcn-player";
import { TextSwell as Composition } from "@/registry/dahomey/snapcn/text-swell";

const props = {
    "text": "Sans frais en plus"
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={110} fps={30} settleFrame={77} themeProps={{"color":"foreground"}} title="Titre en vague de lettres" />;
}
