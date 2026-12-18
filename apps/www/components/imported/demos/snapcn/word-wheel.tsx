"use client";

/**
 * Word Wheel demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer } from "./snapcn-player";
import { WordWheel as Composition } from "@/registry/dahomey/snapcn/word-wheel";

const props = {
    "headline": "Lagune pour",
    "words": "Lancements, Fondateurs, Indépendants, Agences, Designers, Jeunes pousses, Outils, Artisans, Nouveautés"
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={66} fps={30} settleFrame={56} modeProp="mode" title="Roue de mots à rouleau" />;
}
