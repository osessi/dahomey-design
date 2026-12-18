"use client";

/**
 * Word Captions demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer } from "./snapcn-player";
import { WordCaptions as Composition } from "@/registry/dahomey/snapcn/word-captions";

const props = {
    "words": "Vous perdez trois heures chaque semaine sur des factures à la main sans même le voir"
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={96} fps={30} settleFrame={73} title="Sous-titres mot par mot" />;
}
