"use client";

/**
 * Karaoke Captions demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer } from "./snapcn-player";
import { KaraokeCaptions as Composition } from "@/registry/dahomey/snapcn/karaoke-captions";

const props = {
    "text": "Lagune rapproche chaque transaction automatiquement",
    "emphasize": "automatiquement"
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={150} fps={30} settleFrame={134} title="Sous-titres karaoké" />;
}
